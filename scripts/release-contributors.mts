import { execFile } from 'node:child_process';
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

export async function readReleaseContributors(
  options: GitHubOptions & {
    directory: string;
    version: string;
    previousVersion?: string;
    excludedContributors?: string[];
  }
): Promise<ReleaseContributors> {
  const git = async (...args: string[]) =>
    (await execFileAsync('git', args, { cwd: options.directory, maxBuffer: 32 * 1024 * 1024 })).stdout.trim();

  if ((await git('rev-parse', '--is-shallow-repository')) === 'true') {
    throw new Error('Contributor credits require complete Git history. Fetch all history and tags first.');
  }

  // An existing release must stay pinned to its tag, even when HEAD has advanced.
  const hasTag = (await git('tag', '--list', options.version)) === options.version;
  const releaseRef = hasTag ? `refs/tags/${options.version}` : 'HEAD';
  const releaseIds = (await git('rev-list', releaseRef, '--')).split('\n').filter(Boolean);
  const previousIds = options.previousVersion
    ? (await git('rev-list', `refs/tags/${options.previousVersion}`, '--')).split('\n').filter(Boolean)
    : [];
  const commits = await readCommitAuthors([...new Set([...releaseIds, ...previousIds])], options);

  return summarizeContributors(commits, new Set(releaseIds), new Set(previousIds), options.excludedContributors);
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

export function summarizeContributors(
  commits: CommitAuthors[],
  releaseIds: ReadonlySet<string>,
  previousIds: ReadonlySet<string>,
  excludedContributors: string[] = []
): ReleaseContributors {
  const excluded = new Set(excludedContributors.map((identity) => identity.trim().replace(/^@/, '').toLowerCase()));
  // A linked identity on another commit also resolves older, unlinked uses of the same email.
  const usersByEmail = new Map<string, NonNullable<GitAuthor['user']>>();
  for (const { authors } of commits) {
    for (const author of authors) {
      if (author.user && author.email) usersByEmail.set(author.email.trim().toLowerCase(), author.user);
    }
  }

  const previousContributors = new Set<string>();
  const contributors = new Map<string, Contributor>();
  for (const { oid, authors } of commits) {
    for (const author of authors) {
      const email = author.email?.trim().toLowerCase();
      const user = author.user ?? (email ? usersByEmail.get(email) : undefined);
      if (isAutomation({ ...author, user: user ?? null }, excluded)) continue;
      const name = user?.name?.trim() || author.name?.trim() || user?.login;
      if (!name) throw new Error(`Commit ${oid} has an author without a name or GitHub identity`);
      const key = user ? `user:${user.id}` : email ? `email:${email}` : `name:${name}`;
      if (previousIds.has(oid)) previousContributors.add(key);
      if (releaseIds.has(oid) && !previousIds.has(oid) && !contributors.has(key)) {
        contributors.set(key, { name, ...(user ? { login: user.login } : {}) });
      }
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
