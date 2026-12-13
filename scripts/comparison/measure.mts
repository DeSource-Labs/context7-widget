import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import lighthouse, { generateReport, snapshot, type Result, type RunnerResult } from 'lighthouse';
import type { Browser, Page as AuditPage } from 'puppeteer-core';
import { example, exposeShadowRoot } from './behavior.mts';

// Deliver 200 text deltas in 20 reads. Both clients parse the same SSE bytes.
const batches = Array.from({ length: 20 }, (_, i) =>
  [`${i + 1}. `, 'Pass ', '**page** ', 'to ', '`list()` ', 'to ', 'fetch ', 'the ', 'next ', 'results.\n']
    .map((delta) => `data: ${JSON.stringify({ type: 'text-delta', delta })}\n\n`)
    .join('')
);

export async function sample(page: Page, url: string, client: string) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('requestfailed', (request) => errors.push(request.url()));
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable', { timeDomain: 'threadTicks' });
  async function cpuMs() {
    const { metrics } = await session.send('Performance.getMetrics');
    const tasks = metrics.find((entry) => entry.name === 'TaskDuration');
    assert.ok(tasks);
    return tasks.value * 1000;
  }

  await page.goto(url);
  await page.waitForTimeout(250);
  const startup = await cpuMs();
  assert.equal(await page.locator('main h1').textContent(), 'Documentation');
  const readAssets = () =>
    page.evaluate(() =>
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map((entry) => ({
        path: new URL(entry.name).pathname,
        bytes: (entry as PerformanceResourceTiming).encodedBodySize
      }))
    );
  const assets = await readAssets();
  let onOpen: typeof assets = [];
  let answer = 0;
  if (client !== 'baseline') {
    // Both fixtures expose the launcher first in the tab order, including in closed Shadow DOM.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    if (client.endsWith('deferred')) {
      await page.locator('.c7-input:focus').waitFor();
    }
    onOpen = (await readAssets()).slice(assets.length);
    if (client === 'deferred')
      assert.deepEqual(
        onOpen.map((asset) => asset.path),
        ['/widget.js']
      );
    await page.keyboard.insertText('How do I paginate?');
    const done = await page.evaluateHandle((chunks) => {
      const data = chunks.map((chunk) => new TextEncoder().encode(chunk));
      const state = { complete: false };
      globalThis.fetch = (input) => {
        const url = input instanceof Request ? input.url : input.toString();
        if (!url.endsWith('/api/v2/widget/chat')) return Promise.reject(new Error(`Unexpected request ${url}`));
        const body = new ReadableStream({
          async start(controller) {
            // Space reads 25 ms apart so each client processes the same paced stream.
            for (const bytes of data) {
              controller.enqueue(bytes);
              await new Promise((resolve) => setTimeout(resolve, 25));
            }
            controller.close();
            state.complete = true;
          }
        });
        return Promise.resolve(new Response(body));
      };
      return state;
    }, batches);
    const start = await cpuMs();
    await page.keyboard.press('Enter');
    await page.waitForFunction((state) => state.complete, done, { polling: 50 });
    await page.waitForTimeout(100);
    answer = (await cpuMs()) - start;
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    assert.equal(
      nodes.filter((node) => node.role?.value === 'StaticText' && node.name?.value.includes('next results.')).length,
      20,
      'Incomplete Markdown answer'
    );
  }
  assert.deepEqual(errors, []);
  assert.ok(assets.length && [...assets, ...onOpen].every((asset) => asset.bytes > 0), 'Missing encoded response size');
  return { assets, onOpen, startup, answer };
}

async function save(report: RunnerResult | undefined, file: string) {
  assert.ok(report && !report.lhr.runtimeError, report?.lhr.runtimeError?.message);
  await writeFile(file + '.json', JSON.stringify(report.lhr));
  await writeFile(file + '.html', generateReport(report.lhr));
  return report.lhr;
}

function score(report: Result, category: string) {
  const value = report.categories[category].score;
  assert.ok(typeof value === 'number');
  return Math.round(value * 100);
}

type Audit = Result['audits'][string];
type Issues = Record<string, string>;

function failureMessage({ id, details, title, displayValue, numericValue }: Audit) {
  if (id === 'network-dependency-tree-insight') return 'Network dependency chain';
  if (id === 'render-blocking-insight' && details?.type === 'table') {
    const css = details.items.every(({ url }) => typeof url === 'string' && url.endsWith('.css'));
    return (css ? 'Blocking CSS' : 'Render blocking') + ' · ' + displayValue;
  }
  if (id === 'unused-javascript' && details?.type === 'opportunity') {
    return 'Unused JS · ' + ((details.overallSavingsBytes ?? 0) / 1024).toFixed(1) + ' KiB';
  }
  if (id === 'cache-insight') return 'Short cache lifetime · ' + ((numericValue ?? 0) / 1024).toFixed(1) + ' KiB';
  if (id === 'color-contrast' && details?.type === 'table') {
    const labels = details.items.flatMap(({ node }) =>
      typeof node === 'object' && node && 'nodeLabel' in node && node.nodeLabel ? ['“' + node.nodeLabel + '”'] : []
    );
    if (labels.length) return 'Insufficient contrast on ' + labels.join(' and ') + '.';
  }
  return title + (displayValue ? ' (' + displayValue + ')' : '');
}

function recordFailure(issues: Issues, audit: Audit) {
  const { id, details } = audit;
  if (id !== 'bf-cache' || details?.type !== 'table') {
    issues[id] = failureMessage(audit);
    return;
  }
  for (const { reason } of details.items) {
    if (typeof reason !== 'string') continue;
    issues[id + ':' + reason] =
      reason === 'CacheLimitPrunedOnCriticalMemoryPressure'
        ? 'History cache eviction under memory pressure'
        : 'Back/forward cache · ' + reason;
  }
}

function recordNotices(issues: Issues, { id, displayValue, details }: Audit) {
  if (details?.type !== 'table') return;
  if (id === 'long-tasks' && displayValue) issues[id] = displayValue;
  for (const { severity, description } of details.items) {
    if (severity && typeof description === 'string' && description) issues[id + ':' + description] = description;
  }
}

// Match by audit ID. Titles, bundle hashes and estimated savings can change between builds.
function findings({ audits, categories, runWarnings }: Result) {
  const issues: Issues = {};
  for (const warning of runWarnings) issues['run:' + warning] = warning;
  for (const audit of Object.values(audits)) {
    const { id, title, warnings, score, scoreDisplayMode } = audit;
    for (const warning of warnings ?? []) issues[id + ':' + warning] = id + ' · ' + warning;
    if (scoreDisplayMode === 'error') {
      issues['error:' + id] = title + ' (audit error)';
    } else if (score !== null && score < 1) {
      recordFailure(issues, audit);
    } else {
      recordNotices(issues, audit);
    }
  }
  const applicable = categories.accessibility.auditRefs.filter(({ id }) => audits[id].score !== null).length;
  return { issues, applicable };
}

async function auditChat(page: AuditPage, url: string, file: string, client: string) {
  if (client === 'official') await page.evaluateOnNewDocument(exposeShadowRoot);
  await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
  await page.goto(url);
  await page.waitForNetworkIdle({ idleTime: 200 });
  await page.evaluate((answer) => {
    globalThis.fetch = (input) => {
      const url = input instanceof Request ? input.url : input.toString();
      if (!url.endsWith('/api/v2/widget/chat')) return Promise.reject(new Error(`Unexpected request ${url}`));
      const body = `data: ${JSON.stringify({ type: 'text-delta', delta: answer })}\n\n`;
      return Promise.resolve(new Response(body));
    };
  }, example);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const input = await page.waitForSelector('pierce/.c7-input', { visible: true, timeout: 5000 });
  assert.ok(input);
  await input.type('How do I fetch the second page?');
  await input.press('Enter');
  await page.waitForSelector('pierce/pre code', { visible: true, timeout: 5000 });
  await new Promise((resolve) => setTimeout(resolve, 300));
  const report = await save(
    await snapshot(page, { flags: { onlyCategories: ['accessibility'], logLevel: 'error' } }),
    file + '-open'
  );
  for (const id of ['button-name', 'label']) {
    assert.ok(typeof report.audits[id]?.score === 'number', 'Lighthouse missed the chat controls on ' + file);
  }
  return { score: score(report, 'accessibility'), ...findings(report) };
}

export async function audit(chrome: Browser, url: string, file: string, client: string) {
  const page = await chrome.newPage();
  try {
    const onlyCategories = ['performance', 'accessibility', 'best-practices', 'seo'];
    const report = await save(await lighthouse(url, { logLevel: 'error', onlyCategories }, undefined, page), file);
    const { audits, lighthouseVersion } = report;
    return {
      lighthouseVersion,
      scores: onlyCategories.map((id) => score(report, id)),
      ...findings(report),
      open: client === 'baseline' ? null : await auditChat(page, url, file, client),
      lcp: Math.round(audits['largest-contentful-paint'].numericValue!),
      tbt: Math.round(audits['total-blocking-time'].numericValue!),
      cls: Number(audits['cumulative-layout-shift'].numericValue!.toFixed(3))
    };
  } finally {
    await page.close();
  }
}
