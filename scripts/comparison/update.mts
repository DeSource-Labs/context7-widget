import assert from 'node:assert/strict';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import type { Row } from './run.mts';

const { date, sha, rounds, results } = JSON.parse(await readFile('output/comparison/samples.json', 'utf8')) as {
  date: string;
  sha: string;
  rounds: number;
  results: Row[];
};
const labels: Record<string, string> = {
  html: 'HTML',
  baseline: 'No widget',
  official: 'Official',
  script: 'DeSource script',
  deferred: 'Script on click',
  typescript: 'TypeScript',
  angular: 'Angular',
  react: 'React',
  svelte: 'Svelte',
  vue: 'Vue',
  nuxt: 'Nuxt'
};
const checks: Record<string, string> = {
  multiline: 'Send a multiline question',
  indentation: 'Keep code indentation',
  follows: 'Follow a long reply to the end',
  copyCode: 'Copy just the code',
  copyAnswer: 'Copy the full Markdown reply',
  retry: 'Retry a failed request',
  escape: 'Close with Escape and restore focus',
  stop: 'Stop and keep the partial reply'
};
const keys = Object.keys(checks);
const find = (client: string, host = 'html') => results.find((r) => r.host === host && r.client === client)!;
const official = find('official');
const script = find('script');
const mark = (pass: boolean) => (pass ? '✓' : '—');
const label = (r: Row) => labels[r.client] ?? labels[r.client.replace(/-deferred$/, '')] + ' on click';
const categories = ['Performance', 'Accessibility', 'Best practices', 'SEO'];
const clients = results.filter((r) => r.client !== 'baseline');
for (const row of clients) {
  assert.deepEqual(Object.keys(row.checks).sort(), [...keys].sort());
  assert.ok(row.open);
}

const native = clients.filter((r) => r.client === 'official');
const desource = clients.filter((r) => r.client !== 'official');
const eager = desource.filter((r) => !r.client.endsWith('deferred'));
const change = (r: Row) => {
  const percent = Math.round((1 - r.answer / find('official', r.host).answer) * 1000) / 10;
  return percent === 0 ? 'the same' : Math.abs(percent) + '% ' + (percent > 0 ? 'less' : 'more');
};
const duration = (r: Row) => r.answer.toFixed(2) + ' ms';
const openIssues = (row: Row) => Object.values(row.open!.issues);
function table(headers: string[], rows: (number | string)[][]) {
  return [headers, headers.map(() => '---'), ...rows]
    .map(
      (row) => '| ' + row.map((value) => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ')).join(' | ') + ' |'
    )
    .join('\n');
}

async function replace(file: string, content: string) {
  const source = await readFile(file, 'utf8');
  const region = /<!-- comparison:start -->[\s\S]*?<!-- comparison:end -->/;
  assert.match(source, region);
  await writeFile(file, source.replace(region, `<!-- comparison:start -->\n\n${content}\n\n<!-- comparison:end -->`));
}

const summary = table(
  ['On a plain HTML page', 'Official script', 'DeSource script'],
  [
    ...keys.map((key) => [checks[key], mark(official.checks[key]), mark(script.checks[key])]),
    ['CPU time for one streamed reply', duration(official), duration(script)],
    ['Lighthouse · Accessibility with chat open', ...[official, script].map((r) => r.open!.score + '/100')],
    ...categories.map((category, i) => [
      `Lighthouse · ${category}`,
      ...[official, script].map((r) => r.scores[i] + '/100')
    ])
  ]
);

await replace(
  'README.md',
  `On a plain HTML page, DeSource used **${change(script)} CPU time** to display
the same streamed reply. With chat open, Lighthouse scored DeSource
**${script.open!.score}/100 for accessibility**.

${summary}

Both widgets opened from the keyboard and answered the question. A dash
means the extra action was unavailable or failed. CPU times are medians of
${rounds} runs on ${date} with the same 200-part reply. The [open chat
test](COMPARISON.md#mobile-lighthouse) exposes the official script’s closed
shadow root so Lighthouse can inspect both panels.`
);

const passes = (rows: Row[], key: string) => rows.filter((r) => r.checks[key]).length + '/' + rows.length;
function range(values: number[]) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? String(min) : min + '–' + max;
}
function scores(name: string, rows: Row[]) {
  return [
    name,
    rows.length,
    ...categories.map((_, i) => range(rows.map((r) => r.scores[i]))),
    rows[0].open ? range(rows.map((r) => r.open!.score)) : '—'
  ];
}
const comparedTime = (r: Row) => duration(r) + ' (' + change(r) + ')';
const report = [
  '## Chat controls',
  `Both widgets opened from the keyboard and answered the question. We tested the
official script on ${native.length} hosts and each of the ${eager.length} DeSource integrations with
both eager and first-click loading. The table shows how many installations
passed each check.`,
  table(
    ['Reader action', 'Official', 'DeSource'],
    keys.map((key) => [checks[key], passes(native, key), passes(desource, key)])
  ),
  '## CPU time per streamed reply',
  `We replayed the same 200-part answer in both widgets. The percentages
compare median CPU time across ${rounds} runs with the official script on the
same host. Measurement starts when the reader sends a question with chat
already open. The replay excludes live API latency.`,
  table(
    ['Integration', 'Official', 'DeSource (eager)', 'DeSource (deferred)'],
    eager.map((r) => {
      const lazy = find(r.client === 'script' ? 'deferred' : r.client + '-deferred', r.host);
      return [
        r.client === 'script' ? 'HTML script' : label(r),
        duration(find('official', r.host)),
        comparedTime(r),
        comparedTime(lazy)
      ];
    })
  ),
  '## Mobile Lighthouse',
  'The first four scores cover page load. The last measures accessibility with the completed answer visible. Each column shows the range of scores across the pages tested.',
  table(
    ['Page', 'Count', ...categories, 'Open chat accessibility'],
    [
      scores(
        'Without chat',
        results.filter((r) => r.client === 'baseline')
      ),
      scores('Official', native),
      scores('DeSource', desource)
    ]
  ),
  `For the open chat test we exposed the official script’s closed shadow root to Lighthouse. It ran ${range(native.map((r) => r.open!.applicable))} applicable automated checks on the official panel and ${range(desource.map((r) => r.open!.applicable))} on DeSource.`,
  ...[...new Set(clients.flatMap(openIssues))].map((issue) => {
    const affected = clients.filter((r) => openIssues(r).includes(issue));
    const names = [...new Set(affected.map(label))];
    const count = clients.filter((r) => names.includes(label(r))).length;
    return `- **${names.join(', ')}** (${affected.length} of ${count} pages) · ${issue}`;
  }),
  `Measured ${date} against the [saved official script](upstream/context7-widget.latest.js) (SHA-256 \`${sha}\`).`
];
await replace('COMPARISON.md', report.join('\n\n'));

// Only ship data used by the public comparison. Full reports stay in output/comparison.
const rows = results.map((r) => ({
  host: r.host,
  client: r.client,
  label: label(r),
  checks: r.client === 'baseline' ? [] : keys.map((key) => r.checks[key]),
  answer: r.answer,
  change: r.client === 'baseline' || r.client === 'official' ? null : change(r),
  scores: r.scores,
  open: r.open && { score: r.open.score, issues: openIssues(r) }
}));
await writeFile(
  'demo/app/utils/comparison.json',
  JSON.stringify({ date, rounds, checks: Object.values(checks), rows })
);
await copyFile('output/comparison/comparison.png', 'demo/public/comparison.png');

// Compare stable audit IDs locally, even when Lighthouse's estimates change between builds.
const diagnostics = results.map((row) => {
  const baseline = find('baseline', row.host);
  const introduced: string[] = [];
  const inherited: string[] = [];
  const observations: string[] = [];
  for (const [id, message] of Object.entries(row.issues)) {
    if (['long-tasks', 'max-potential-fid', 'bf-cache:CacheLimitPrunedOnCriticalMemoryPressure'].includes(id)) {
      observations.push(message);
    } else if (Object.hasOwn(baseline.issues, id)) {
      inherited.push(message);
    } else {
      introduced.push(message);
    }
  }
  return { host: row.host, client: row.client, introduced, inherited, observations };
});
await writeFile('output/comparison/diagnostics.json', JSON.stringify(diagnostics, null, 2) + '\n');
