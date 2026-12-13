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
  startup: number;
  answer: number;
  samples: Awaited<ReturnType<typeof sample>>[];
};
const results: Row[] = [];
const chrome = await launch({ executablePath: chromium.executablePath(), defaultViewport: null });
try {
  await mkdir(output, { recursive: true });
  const browser = await chromium.connectOverCDP(chrome.wsEndpoint());
  await writeFile(`${output}/comparison.png`, await preview(browser));
  for (const host of ['html', 'angular', 'react', 'svelte', 'vue', 'nuxt'] as const) {
    console.log(`Building ${host}`);
    const clients = Object.entries(await sites(host)).map(([client, files]) => ({
      client,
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
      for (let round = 0; round < rounds; round++) {
        for (const entry of round % 2 ? [...clients].reverse() : clients) {
          entry.samples.push(await visit(entry, (page, url) => sample(page, url, entry.client)));
        }
      }
      for (const entry of clients) {
        const { client, samples } = entry;
        const checks =
          client === 'baseline'
            ? {}
            : await visit(entry, (page, url) => checkBehavior(page, url, client === 'official'));
        const report = await audit(chrome, origin(entry) + '/', `${output}/${host}-${client}`, client);
        const median = (values: number[]) =>
          Number(values.sort((a, b) => a - b)[Math.floor(values.length / 2)].toFixed(2));
        const gzip = median(samples.map(({ assets }) => assets.reduce((sum, asset) => sum + asset.bytes, 0)));
        const startup = median(samples.map((s) => s.startup));
        const answer = median(samples.map((s) => s.answer));
        const row = { host, client, gzip, startup, answer, checks, ...report };
        assert.ok(
          samples.every((s) => s.assets.reduce((sum, a) => sum + a.bytes, 0) === gzip),
          'Inconsistent page bytes'
        );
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
