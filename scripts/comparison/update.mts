import assert from 'node:assert/strict';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import type { Row } from './run.mts';

const { date, sha, chromium, node, cpu, rounds, results } = JSON.parse(
  await readFile('output/comparison/samples.json', 'utf8')
) as {
  date: string;
  sha: string;
  chromium: string;
  node: string;
  cpu: string;
  rounds: number;
  results: Row[];
};
const labels: Record<string, string> = {
  html: 'HTML',
  baseline: 'No widget',
  official: 'Official',
  script: 'DeSource script',
  deferred: 'First click',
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
const kib = (bytes: number) => (bytes / 1024).toFixed(2);
const find = (client: string, host = 'html') => results.find((r) => r.host === host && r.client === client)!;
const official = find('official');
const script = find('script');
const scriptSize = (row: Row) => kib(row.samples[0].assets.find((a) => a.path === '/widget.js')!.bytes);
const added = (row: Row) => kib(row.gzip - find('baseline', row.host).gzip);
const mark = (pass: boolean) => (pass ? '✓' : '—');
const lighthouse = script.lighthouseVersion;
const common = results[0].issues.filter((issue) => results.every((row) => row.issues.includes(issue)));
const findings = (r: Row) =>
  r.issues
    .filter((issue) => !common.includes(issue))
    .map((issue) =>
      issue.includes('CacheLimitPrunedOnCriticalMemoryPressure')
        ? 'Chrome evicted the page from the back/forward cache under memory pressure'
        : issue
    );
const clients = results.filter((r) => r.client !== 'baseline');
for (const row of clients) {
  assert.deepEqual(Object.keys(row.checks).sort(), [...keys].sort());
  assert.ok(row.open);
  if (!row.open.issues.length) continue;
  const file = `output/comparison/${row.host}-${row.client}-open.json`;
  const { audits } = JSON.parse(await readFile(file, 'utf8')) as import('lighthouse').Result;
  const contrast = audits['color-contrast'];
  if (contrast.score === 0 && contrast.details?.type === 'table') {
    const elements = contrast.details.items
      .map(({ node }) => (typeof node === 'object' && node && 'nodeLabel' in node ? node.nodeLabel : ''))
      .filter(Boolean);
    if (elements.length) {
      const issue = `Insufficient contrast on ${elements.map((label) => '“' + label + '”').join(' and ')}.`;
      row.open.issues = row.open.issues.map((item) => (item === contrast.title ? issue : item));
    }
  }
}
const categories = ['Performance', 'Accessibility', 'Best practices', 'SEO'];
const host = (r: Row) => [labels[r.host], r.client === r.host ? 'Component' : labels[r.client]];

function table(headers: string[], rows: (number | string)[][]) {
  return [headers, headers.map(() => '---'), ...rows].map((row) => '| ' + row.join(' | ') + ' |').join('\n');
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
    ['Script size, gzip', ...[official, script].map((r) => scriptSize(r) + ' KiB')],
    ['Page startup CPU', ...[official, script].map((r) => r.startup + ' ms')],
    ['CPU for one streamed reply', ...[official, script].map((r) => r.answer + ' ms')],
    ...categories.map((category, i) => [
      `Lighthouse · ${category}`,
      ...[official, script].map((r) => r.scores[i] + '/100')
    ]),
    ['Lighthouse · Accessibility with chat open', ...[official, script].map((r) => r.open!.score + '/100')]
  ]
);
await replace(
  'README.md',
  `${summary}

The official script is smaller. Either script can wait until the reader opens chat.
To keep DeSource out of the initial download,
[load it on the first click](docs/INTEGRATION.md#load-the-script-on-the-first-click).
That example adds **${added(find('deferred'))} KiB gzip** for the button and loader,
then downloads the ${scriptSize(script)} KiB script when the visitor opens chat.

CPU times are medians from ${rounds} Chromium runs on ${date}. Both clients
received the same 200 text deltas. Both widgets opened from the keyboard and
rendered the reply. A dash means the extra action failed or was unavailable.

The first four Lighthouse scores cover mobile startup. Lighthouse cannot see
inside the official script’s closed shadow root. A separate [accessibility
test](COMPARISON.md#mobile-lighthouse) exposes it to the scanner and checks
both panels after the same answer appears.`
);

const report = [
  `Measured ${date} with Chromium ${chromium}, Lighthouse ${lighthouse} and Node ${node} on ${cpu}.
The [upstream snapshot](upstream/context7-widget.latest.js) has SHA-256 \`${sha}\`.`,
  '## What loads and what runs',
  `Gzip sizes are in KiB. **Added** is the difference from the same host without chat.
CPU times are medians of ${rounds} runs, in milliseconds. The first-click row excludes
the ${scriptSize(script)} KiB script from startup and includes it when testing chat.`,
  table(
    ['Host', 'Integration', 'Page', 'Added', 'Startup CPU', 'Reply CPU'],
    results.map((r) => [...host(r), kib(r.gzip), added(r), r.startup, r.answer || '—'])
  ),
  '## Chat controls',
  'Every integration opened from the keyboard, sent a question and rendered a streamed answer. The table shows the additional actions tested.',
  table(
    ['Integration', 'Multiline', 'Indentation', 'Follow', 'Copy code', 'Copy reply', 'Retry', 'Escape', 'Stop'],
    clients.map((r) => [
      r.client === 'official' ? labels[r.host] + ' + official' : labels[r.client],
      ...keys.map((key) => mark(r.checks[key]))
    ])
  ),
  '## Mobile Lighthouse',
  'The first four scores measure startup. The last score measures accessibility after the answer appears. Parentheses show how many automated accessibility checks applied in each state. Lighthouse weights checks differently.',
  table(
    ['Host', 'Integration', ...categories, 'Open chat accessibility'],
    results.map((r) => [
      ...host(r),
      r.scores[0],
      `${r.scores[1]} (${r.applicable})`,
      r.scores[2],
      r.scores[3],
      r.open ? `${r.open.score} (${r.open.applicable})` : '—'
    ])
  ),
  '### Open chat findings',
  ...[...new Set(clients.flatMap((r) => r.open!.issues))].map((issue) => {
    const affected = clients.filter((r) => r.open!.issues.includes(issue));
    const names = [...new Set(affected.map((r) => labels[r.client]))];
    return `- **${names.join(', ')}** · ${issue} (${affected.length} of ${clients.length} widget pages)`;
  }),
  clients.every((r) => !r.open!.issues.length) ? 'No automated checks failed.' : '',
  '### Startup findings',
  'LCP and TBT are in milliseconds. Each row lists findings beyond those shared by every page.',
  table(
    ['Host', 'Integration', 'LCP', 'TBT', 'CLS', 'Findings'],
    results.map((r) => [...host(r), r.lcp, r.tbt, r.cls, findings(r).join('<br>') || '—'])
  ),
  ...(common.length
    ? [
        'Lighthouse also reported these findings on every page, including the six pages without chat.',
        common.map((issue) => '- ' + issue).join('\n')
      ]
    : [])
];
await replace('COMPARISON.md', report.filter(Boolean).join('\n\n'));

const rows = results.map((r) => ({
  host: r.host,
  client: r.client,
  label: labels[r.client],
  checks: r.client === 'baseline' ? [] : keys.map((key) => r.checks[key]),
  added: added(r),
  startup: r.startup,
  answer: r.answer,
  scores: r.scores,
  applicable: r.applicable,
  open: r.open,
  lcp: r.lcp,
  tbt: r.tbt,
  cls: r.cls,
  findings: findings(r)
}));
await writeFile(
  'demo/app/utils/comparison.json',
  JSON.stringify({ date, rounds, lighthouse, common, checks: Object.values(checks), rows })
);
await copyFile('output/comparison/comparison.png', 'demo/public/comparison.png');
