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
const kib = (bytes: number) => (bytes / 1024).toFixed(2);
const find = (client: string, host = 'html') => results.find((r) => r.host === host && r.client === client)!;
const official = find('official');
const script = find('script');
const scriptSize = (row: Row) => kib(row.samples[0].assets.find((a) => a.path === '/widget.js')!.bytes);
const added = (row: Row) => kib(row.gzip - find('baseline', row.host).gzip);
const mark = (pass: boolean) => (pass ? '✓' : '—');
const lighthouse = script.lighthouseVersion;
const label = (r: Row) => labels[r.client] ?? labels[r.client.replace(/-deferred$/, '')] + ' on click';
const host = (r: Row) => [labels[r.host], r.client === r.host ? 'Component' : label(r)];
const categories = ['Performance', 'Accessibility', 'Best practices', 'SEO'];
const clients = results.filter((r) => r.client !== 'baseline');
for (const row of clients) {
  assert.deepEqual(Object.keys(row.checks).sort(), [...keys].sort());
  assert.ok(row.open);
}

const common = Object.keys(results[0].issues).filter((key) =>
  results.every((r) => r.issues[key] === results[0].issues[key])
);
function classify(row: Row) {
  const baseline = find('baseline', row.host);
  const introduced: string[] = [];
  const inherited: string[] = [];
  const observations: string[] = [];
  for (const [id, message] of Object.entries(row.issues)) {
    if (common.includes(id)) continue;
    if (['long-tasks', 'max-potential-fid', 'bf-cache:CacheLimitPrunedOnCriticalMemoryPressure'].includes(id)) {
      observations.push(message);
    } else if (Object.hasOwn(baseline.issues, id)) {
      inherited.push(message);
    } else {
      introduced.push(message);
    }
  }
  return { introduced, inherited, observations };
}

const lines = (values: string[]) => values.join('<br>') || '—';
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
const loading = table(
  ['Install', 'Eager', 'Deferred', 'First open', 'New findings, eager', 'New findings, deferred'],
  clients
    .filter((r) => r.client !== 'official' && !r.client.endsWith('deferred'))
    .map((row) => {
      const lazy = find(row.client === 'script' ? 'deferred' : row.client + '-deferred', row.host);
      return [
        label(row),
        added(row),
        added(lazy),
        kib(lazy.onOpen),
        lines(classify(row).introduced),
        lines(classify(lazy).introduced)
      ];
    })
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
both panels after the same answer appears.

### What does each integration add?

Sizes are KiB gzip above the same page without chat. **Eager** and **Deferred**
show the initial cost. **First open** is the extra download when someone
opens the deferred widget. The last two columns show Lighthouse findings
absent from that host without chat. Both scripts trigger a cache warning
on plain HTML because the test server caches assets for one hour.

${loading}

Angular's deferred warning covers a shared Angular and RxJS file. The chat
code downloads separately. See [which findings come from the widget](COMPARISON.md#which-findings-come-from-the-widget)
and [what Lighthouse found on the hosts](COMPARISON.md#startup-findings).`
);

const report = [
  `Measured ${date} with Chromium ${chromium}, Lighthouse ${lighthouse} and Node ${node} on ${cpu}.
The [upstream snapshot](upstream/context7-widget.latest.js) has SHA-256 \`${sha}\`.`,
  '## What loads and what runs',
  `Gzip sizes are in KiB. **Added** is the difference from the same host without chat.
**First open** counts assets requested after activating the launcher. **Total added**
includes both phases. CPU times are medians of ${rounds} runs, in milliseconds.`,
  table(
    ['Host', 'Integration', 'Page', 'Added', 'First open', 'Total added', 'Startup CPU', 'Reply CPU'],
    results.map((r) => [
      ...host(r),
      kib(r.gzip),
      added(r),
      kib(r.onOpen),
      kib(r.gzip + r.onOpen - find('baseline', r.host).gzip),
      r.startup,
      r.answer || '—'
    ])
  ),
  '## Chat controls',
  'Every integration opened from the keyboard, sent a question and rendered a streamed answer. The table shows the additional actions tested.',
  table(
    ['Integration', 'Multiline', 'Indentation', 'Follow', 'Copy code', 'Copy reply', 'Retry', 'Escape', 'Stop'],
    clients.map((r) => [
      r.client === 'official' ? labels[r.host] + ' + official' : label(r),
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
  ...[...new Set(clients.flatMap(openIssues))].map((issue) => {
    const affected = clients.filter((r) => openIssues(r).includes(issue));
    const names = [...new Set(affected.map(label))];
    const count = clients.filter((r) => names.includes(label(r))).length;
    return `- **${names.join(', ')}** (${affected.length} of ${count} pages) · ${issue}`;
  }),
  clients.every((r) => !openIssues(r).length) ? 'No automated checks failed.' : '',
  '### Startup findings',
  `We compare Lighthouse audit IDs with the same host without chat. **New** means the
audit first appeared with this integration. **Already on host** uses the current
row’s estimates, so a change in wasted bytes stays visible even if the audit
already applied. Lighthouse estimates unused JavaScript for the whole bundle.
A new warning can mean the combined app crossed a reporting threshold.`,
  table(
    ['Host', 'Integration', 'New', 'Already on host'],
    results.map((r) => {
      const { introduced, inherited } = classify(r);
      return [...host(r), lines(introduced), lines(inherited)];
    })
  ),
  '### Timing observations',
  `LCP and TBT are in milliseconds. Long tasks, potential input delay and browser
cache evictions can vary between runs. We show these separately because a
single navigation cannot establish that the widget caused them.`,
  table(
    ['Host', 'Integration', 'LCP', 'TBT', 'CLS', 'Observations'],
    results.map((r) => [...host(r), r.lcp, r.tbt, r.cls, lines(classify(r).observations)])
  ),
  ...(common.length
    ? [
        'Lighthouse also reported these findings on every page, including the six pages without chat.',
        common.map((key) => '- ' + results[0].issues[key]).join('\n')
      ]
    : [])
];
await replace('COMPARISON.md', report.filter(Boolean).join('\n\n'));

const rows = results.map((r) => ({
  host: r.host,
  client: r.client,
  label: label(r),
  checks: r.client === 'baseline' ? [] : keys.map((key) => r.checks[key]),
  added: added(r),
  onOpen: kib(r.onOpen),
  startup: r.startup,
  answer: r.answer,
  scores: r.scores,
  applicable: r.applicable,
  open: r.open && { ...r.open, issues: openIssues(r) },
  lcp: r.lcp,
  tbt: r.tbt,
  cls: r.cls,
  ...classify(r)
}));
await writeFile(
  'demo/app/utils/comparison.json',
  JSON.stringify({
    date,
    rounds,
    lighthouse,
    common: common.map((key) => results[0].issues[key].replaceAll('`', '')),
    checks: Object.values(checks),
    rows
  })
);
await copyFile('output/comparison/comparison.png', 'demo/public/comparison.png');
