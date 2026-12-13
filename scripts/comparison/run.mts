import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { cpus } from 'node:os';
import { launch } from 'puppeteer-core';
import { chromium, type Page } from '@playwright/test';
import { preview } from './preview.mts';
import { checkBehavior } from './behavior.mts';
import { audit, sample } from './measure.mts';
import { serve, sha, sites } from './sites.mts';

const output = 'output/comparison';
const rounds = 5;
export type Row = Awaited<ReturnType<typeof audit>> & {
  host: string;
  client: string;
  checks: Record<string, boolean>;
  gzip: number;
  onOpen: number;
  startup: number;
  answer: number;
  samples: Awaited<ReturnType<typeof sample>>[];
};

function median(values: number[]) {
  values.sort((a, b) => a - b);
  return Number(values[Math.floor(values.length / 2)].toFixed(2));
}

const results: Row[] = [];
const chrome = await launch({ executablePath: chromium.executablePath(), defaultViewport: null });
try {
  await mkdir(output, { recursive: true });
  const browser = await chromium.connectOverCDP(chrome.wsEndpoint());
  await writeFile(`${output}/comparison.png`, await preview(browser));
  // Keep builds and browser work for other hosts off the CPU during each measurement.
  for (const host of ['html', 'angular', 'react', 'svelte', 'vue', 'nuxt'] as const) {
    console.log(`Building ${host}`);
    const clients = Object.entries(await sites(host)).map(([client, files]) => ({
      client,
      files,
      server: serve(files).listen(0, '127.0.0.1'),
      samples: [] as Row['samples']
    }));
    try {
      await Promise.all(clients.map(({ server }) => once(server, 'listening')));
      async function visit<T>(entry: (typeof clients)[number], test: (page: Page, url: string) => Promise<T>) {
        const url = origin(entry);
        const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
        page.setDefaultTimeout(5000);
        await page
          .context()
          .route('**/*', (route) => (new URL(route.request().url()).origin === url ? route.continue() : route.abort()));
        try {
          return await test(page, url);
        } finally {
          await page.close();
        }
      }
      function origin({ server }: (typeof clients)[number]) {
        const address = server.address();
        assert.ok(address && typeof address !== 'string');
        return `http://127.0.0.1:${address.port}`;
      }
      // Alternate client order and measure one page at a time in the shared browser.
      for (let round = 0; round < rounds; round++) {
        for (const entry of round % 2 ? [...clients].reverse() : clients) {
          entry.samples.push(await visit(entry, (page, url) => sample(page, url, entry.client)));
        }
      }
      for (const entry of clients) {
        const { client, samples, files } = entry;
        const bytes = (assets: Row['samples'][number]['assets']) => assets.reduce((sum, a) => sum + a.bytes, 0);
        const gzip = bytes(samples[0].assets);
        const onOpen = bytes(samples[0].onOpen);
        for (const sample of samples) {
          assert.equal(bytes(sample.assets), gzip, 'Inconsistent startup size');
          assert.equal(bytes(sample.onOpen), onOpen, 'Inconsistent first-open size');
          if (client.endsWith('deferred')) {
            const contains = (assets: typeof sample.assets, marker: string) =>
              assets.some(({ path }) => Buffer.from(files[path.slice(1) || 'index.html']).includes(marker));
            for (const marker of ['api/v2/widget/chat', '.c7-composer']) {
              assert.ok(
                !contains(sample.assets, marker) && contains(sample.onOpen, marker),
                `${client} failed to defer ${marker}`
              );
            }
          }
        }
        const checks =
          client === 'baseline'
            ? {}
            : await visit(entry, (page, url) => checkBehavior(page, url, client === 'official'));
        const report = await audit(chrome, origin(entry) + '/', `${output}/${host}-${client}`, client);
        const startup = median(samples.map((s) => s.startup));
        const answer = median(samples.map((s) => s.answer));
        const row = { host, client, gzip, onOpen, startup, answer, checks, ...report };
        console.log(row);
        results.push({ ...row, samples });
      }
    } finally {
      for (const { server } of clients) server.close();
    }
  }
  const metadata = {
    date: new Date().toISOString().slice(0, 10),
    sha,
    chromium: browser.version(),
    node: process.version,
    cpu: cpus()[0].model,
    rounds
  };
  await writeFile(`${output}/samples.json`, JSON.stringify({ ...metadata, results }, null, 2) + '\n');
  await browser.close();
} finally {
  await chrome.close();
}
