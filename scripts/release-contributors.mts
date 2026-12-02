import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface GitAuthor {
  name: string | null;
  email: string | null;
  user: { id: string; login: string; name: string | null } | null;
}

export interface CommitAuthors {
  oid: string;
  authors: GitAuthor[];
}

interface Contributor {
  name: string;
  login?: string;
}

export interface ReleaseContributors {
  contributors: Contributor[];
  newContributors: Contributor[];
}

interface GitHubOptions {
  repository: string;
  token: string;
  request?: typeof fetch;
}

interface AuthorsPage {
  oid: string;
  authors: {
    nodes: GitAuthor[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
}

interface LocalContributor {
  author: GitAuthor;
  representativeCommit: string;
  isPrimaryAuthor: boolean;
  inPreviousHistory: boolean;
  inRelease: boolean;
}

export async function readReleaseContributors(
  options: GitHubOptions & {
    directory: string;
    version: string;
    previousVersion?: string;
    excludedContributors?: string[];
  }
): Promise<ReleaseContributors> {
  const git = async (...args: string[]) => (await execFileAsync('git', args, { cwd: options.directory })).stdout.trim();

  if ((await git('rev-parse', '--is-shallow-repository')) === 'true') {
    throw new Error('Contributor credits require complete Git history. Fetch all history and tags first.');
  }

  // An existing release must stay pinned to its tag, even when HEAD has advanced.
  const hasTag = (await git('tag', '--list', options.version)) === options.version;
  const releaseRef = hasTag ? `refs/tags/${options.version}` : 'HEAD';
  const releaseCommit = await git('rev-parse', '--verify', `${releaseRef}^{commit}`);
  const previousCommit = options.previousVersion
    ? await git('rev-parse', '--verify', `refs/tags/${options.previousVersion}^{commit}`)
    : undefined;
  const excluded = new Set(
    (options.excludedContributors ?? []).map((identity) => identity.trim().replace(/^@/, '').toLowerCase())
  );
  const identities = new Map<string, LocalContributor>();

  // Scan the release first to retain its Git names when a profile has no display name.
  await scanGitHistory(
    options.directory,
    previousCommit ? `${previousCommit}..${releaseCommit}` : releaseCommit,
    false,
    identities,
    excluded
  );
  if (previousCommit) await scanGitHistory(options.directory, previousCommit, true, identities, excluded);

  const representatives = [
    ...new Set([...identities.values()].map(({ representativeCommit }) => representativeCommit))
  ];
  const commits = await readCommitAuthors(representatives, options);
  return summarizeContributors(identities, commits, excluded);
}

async function scanGitHistory(
  directory: string,
  range: string,
  previous: boolean,
  identities: Map<string, LocalContributor>,
  excluded: ReadonlySet<string>
): Promise<void> {
  const child = spawn(
    'git',
    [
      '-c',
      'trailer.separators=:',
      'log',
      '-z',
      '--no-show-signature',
      '--no-patch',
      '--no-notes',
      '--encoding=UTF-8',
      '--format=%H%x00%an%x00%ae%x00%(trailers:key=Co-authored-by,valueonly,unfold=true,separator=%x0a)',
      range,
      '--'
    ],
    { cwd: directory, stdio: ['ignore', 'pipe', 'pipe'] }
  );
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  let stderr = '';
  child.stderr.on('data', (chunk: string) => {
    stderr = (stderr + chunk).slice(-8192);
  });
  const completion = new Promise<void>((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`Git history scan failed (${signal ?? code}): ${stderr.trim()}`));
    });
  });

  const consume = async () => {
    let buffer = '';
    let fields: string[] = [];
    for await (const chunk of child.stdout) {
      buffer += chunk;
      let separator: number;
      while ((separator = buffer.indexOf('\0')) !== -1) {
        fields.push(buffer.slice(0, separator));
        buffer = buffer.slice(separator + 1);
        if (fields.length !== 4) continue;
        const [oid, name, email, trailers] = fields;
        fields = [];
        if (!/^[\da-f]{40,64}$/.test(oid)) throw new Error('Git history returned an invalid commit ID');
        addIdentity({ name, email, user: null }, oid, true);
        for (const trailer of trailers.split('\n')) {
          const match = /^(.*?)\s*<([^<>]+)>\s*$/.exec(trailer);
          if (match?.[1].trim()) addIdentity({ name: match[1].trim(), email: match[2], user: null }, oid, false);
        }
      }
    }
    if (fields.length || buffer.length) throw new Error('Git history ended with an incomplete author record');
  };

  try {
    // Observe process failures while reading stdout, and require both to finish successfully.
    await Promise.all([completion, consume()]);
  } catch (error) {
    child.kill();
    child.stdout.destroy();
    await completion.catch(() => {});
    throw error;
  }

  function addIdentity(author: GitAuthor, oid: string, primary: boolean): void {
    if (isAutomation(author, excluded)) return;
    const key = localIdentityKey(author);
    const identity = identities.get(key);
    if (!identity) {
      identities.set(key, {
        author,
        representativeCommit: oid,
        isPrimaryAuthor: primary,
        inPreviousHistory: previous,
        inRelease: !previous
      });
      return;
    }
    identity.inPreviousHistory ||= previous;
    identity.inRelease ||= !previous;
    // Primary authors are available even when GitHub cannot recognize a coauthor trailer.
    if (primary && !identity.isPrimaryAuthor) {
      identity.representativeCommit = oid;
      identity.isPrimaryAuthor = true;
    }
  }
}

function localIdentityKey(author: GitAuthor): string {
  const email = author.email?.trim().toLowerCase();
  return email ? `email:${email}` : `name:${author.name?.trim() ?? ''}`;
}

export async function readCommitAuthors(commitIds: string[], options: GitHubOptions): Promise<CommitAuthors[]> {
  const [owner, name, extra] = options.repository.split('/');
  if (!owner || !name || extra) throw new Error('GITHUB_REPOSITORY must use the owner/repository format');
  if (!options.token) throw new Error('GH_TOKEN or GITHUB_TOKEN is required to resolve release contributors');

  const pending = [...new Set(commitIds)].map((oid) => ({
    oid,
    cursor: null as string | null,
    authors: [] as GitAuthor[]
  }));
  const commits: CommitAuthors[] = [];

  // Query exact Git objects rather than a compare endpoint, which can truncate large releases.
  while (pending.length > 0) {
    const batch = pending.splice(0, 25);
    const fields = batch.map(
      ({ oid, cursor }, index) => `commit${index}: object(oid: ${JSON.stringify(oid)}) {
        ... on Commit {
          oid
          authors(first: 100, after: ${JSON.stringify(cursor)}) {
            nodes { name email user { id login name } }
            pageInfo { hasNextPage endCursor }
          }
        }
      }`
    );
    const response = await (options.request ?? fetch)('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${options.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query($owner: String!, $name: String!) {
          repository(owner: $owner, name: $name) { ${fields.join('\n')} }
        }`,
        variables: { owner, name }
      }),
      signal: AbortSignal.timeout(30_000)
    });
    if (!response.ok) throw new Error(`GitHub contributor lookup failed: HTTP ${response.status}`);

    const result = (await response.json()) as {
      data?: { repository: Record<string, AuthorsPage | null> | null };
      errors?: { message: string }[];
    };
    if (result.errors?.length) {
      throw new Error(`GitHub contributor lookup failed: ${result.errors.map(({ message }) => message).join('; ')}`);
    }

    for (const [index, commit] of batch.entries()) {
      const page = result.data?.repository?.[`commit${index}`];
      if (page?.oid !== commit.oid || !page.authors?.nodes.length) {
        throw new Error(`GitHub did not return authors for commit ${commit.oid}`);
      }
      commit.authors.push(...page.authors.nodes);
      const { hasNextPage, endCursor } = page.authors.pageInfo;
      if (hasNextPage) {
        if (!endCursor || endCursor === commit.cursor) throw new Error(`Invalid author cursor for ${commit.oid}`);
        pending.push({ ...commit, cursor: endCursor });
      } else {
        commits.push({ oid: commit.oid, authors: commit.authors });
      }
    }
  }

  return commits;
}

function summarizeContributors(
  identities: ReadonlyMap<string, LocalContributor>,
  commits: CommitAuthors[],
  excluded: ReadonlySet<string>
): ReleaseContributors {
  const authorsByCommit = new Map(commits.map(({ oid, authors }) => [oid, authors]));
  const previousContributors = new Set<string>();
  const contributors = new Map<string, Contributor>();
  for (const [localKey, identity] of identities) {
    const matches = authorsByCommit
      .get(identity.representativeCommit)
      ?.filter((author) => localIdentityKey(author) === localKey);
    const resolved = matches?.find(({ user }) => user !== null) ?? matches?.[0];
    if (!resolved)
      throw new Error(`GitHub did not return the expected author for commit ${identity.representativeCommit}`);
    const { user } = resolved;
    if (isAutomation({ ...identity.author, user }, excluded)) continue;
    const name = user?.name?.trim() || identity.author.name?.trim() || user?.login;
    if (!name)
      throw new Error(`Commit ${identity.representativeCommit} has an author without a name or GitHub identity`);
    const key = user ? `user:${user.id}` : localKey;
    // Membership comes from every local occurrence, not just the commit used for identity lookup.
    if (identity.inPreviousHistory) previousContributors.add(key);
    if (identity.inRelease && !contributors.has(key)) {
      contributors.set(key, { name, ...(user ? { login: user.login } : {}) });
    }
  }

  const sorted = [...contributors].sort(([, left], [, right]) =>
    `${left.name}\0${left.login ?? ''}`.localeCompare(`${right.name}\0${right.login ?? ''}`, 'en')
  );
  return {
    contributors: sorted.map(([, contributor]) => contributor),
    newContributors: sorted.filter(([key]) => !previousContributors.has(key)).map(([, contributor]) => contributor)
  };
}

function isAutomation(author: GitAuthor, excluded: ReadonlySet<string>): boolean {
  const names = [author.name, author.user?.name, author.user?.login].filter(Boolean) as string[];
  const email = author.email?.trim().toLowerCase() ?? '';
  return (
    (email !== '' && excluded.has(email)) ||
    (author.user !== null && excluded.has(author.user.login.toLowerCase())) ||
    names.some(
      (name) =>
        /\[bot\]/i.test(name) ||
        /^(?:github-actions|dependabot|renovate|copilot|claude code|openai codex|cursor agent|devin ai)(?:[ -]bot)?$/i.test(
          name
        )
    ) ||
    /\[bot\]@users\.noreply\.github\.com$/i.test(email) ||
    /^(?:noreply|claude)@anthropic\.com$/.test(email) ||
    /^(?:codex|noreply)@openai\.com$/.test(email) ||
    /^(?:cursoragent|noreply)@cursor\.com$/.test(email) ||
    /^copilot@github\.com$/.test(email) ||
    /^devin@(?:cognition\.ai|cognition-labs\.com)$/.test(email)
  );
}

export function formatContributorSections({ contributors, newContributors }: ReleaseContributors): string {
  const list = (people: Contributor[], empty: string) =>
    people.length
      ? people
          .map(({ name, login }) => {
            const escapedName = name.replace(/[\r\n]+/g, ' ').replace(/[\\`*_{}[\]<>()!#|]/g, '\\$&');
            return `- ${escapedName}${login ? ` ([@${login}](https://github.com/${login}))` : ''}`;
          })
          .join('\n')
      : empty;
  return [
    ...(newContributors.length ? ['### 🎉 New Contributors', list(newContributors, '')] : []),
    '### ❤️ Contributors',
    list(contributors, 'No human contributors in this release.')
  ].join('\n\n');
}
