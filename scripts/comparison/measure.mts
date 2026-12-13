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
  const assets = await page.evaluate(() =>
    [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map((entry) => ({
      path: new URL(entry.name).pathname,
      bytes: (entry as PerformanceResourceTiming).encodedBodySize
    }))
  );
  let answer = 0;
  if (client !== 'baseline') {
    // Both fixtures expose the launcher first in the tab order, including in closed Shadow DOM.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    if (client === 'deferred') {
      assert.deepEqual(
        assets.map((asset) => asset.path),
        ['/']
      );
      assert.equal(
        await page.evaluate(() => performance.getEntriesByName(globalThis.location.origin + '/widget.js').length),
        1
      );
    }
    await page.keyboard.insertText('How do I paginate?');
    const done = await page.evaluateHandle((chunks) => {
      const data = chunks.map((chunk) => new TextEncoder().encode(chunk));
      const state = { complete: false };
      globalThis.fetch = async (input) => {
        if (!String(input).endsWith('/api/v2/widget/chat')) throw new Error(`Unexpected request ${input}`);
        return new Response(
          new ReadableStream({
            async start(controller) {
              for (const bytes of data) {
                controller.enqueue(bytes);
                await new Promise((resolve) => setTimeout(resolve, 25));
              }
              controller.close();
              state.complete = true;
            }
          })
        );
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
  assert.ok(assets.length && assets.every((asset) => asset.bytes > 0), 'Missing encoded response size');
  return { assets, startup, answer };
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

function findings({ audits, categories, runWarnings }: Result) {
  const issues = [...runWarnings];
  for (const audit of Object.values(audits)) {
    const { id, title, displayValue, details, warnings, score, scoreDisplayMode } = audit;
    if (warnings) issues.push(...warnings.map((warning) => id + ' · ' + warning));
    if (scoreDisplayMode === 'error' || (score !== null && score < 1)) {
      const reason =
        id === 'bf-cache' && details?.type === 'table' ? details.items.map((item) => item.reason).join(', ') : '';
      issues.push(title + (reason || displayValue ? ' (' + (reason || displayValue) + ')' : ''));
    } else if (details?.type === 'table') {
      // Lighthouse marks long tasks and missing host security headers as informative even with a perfect score.
      if (id === 'long-tasks' && displayValue) issues.push(displayValue);
      for (const item of details.items) {
        if (item.severity && item.description) issues.push(String(item.description));
      }
    }
  }
  const applicable = categories.accessibility.auditRefs.filter(({ id }) => audits[id].score !== null).length;
  return { issues, applicable };
}

async function auditChat(page: AuditPage, url: string, file: string, client: string) {
  if (client === 'official') await page.evaluateOnNewDocument(exposeShadowRoot);
  await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
  await page.goto(url);
  await page.evaluate((answer) => {
    globalThis.fetch = async (input) => {
      if (!String(input).endsWith('/api/v2/widget/chat')) throw new Error(`Unexpected request ${input}`);
      return new Response(`data: ${JSON.stringify({ type: 'text-delta', delta: answer })}\n\n`);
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
