import assert from 'node:assert/strict';
import type { Browser } from '@playwright/test';
import { example } from './behavior.mts';
import { library } from './fixtures.mts';
import { official, hosted } from './sites.mts';

// Capture the running scripts with the same welcome text, panel size, question and SSE reply.
export async function preview(browser: Browser) {
  const page = await browser.newPage({ viewport: { width: 900, height: 720 }, deviceScaleFactor: 2 });
  const panels = [];
  page.setDefaultTimeout(5000);
  for (const script of [official, hosted]) {
    const enhanced = script === hosted;
    const attrs = enhanced ? 'data-preset="glass" data-theme="dark" data-title="Acme SDK"' : '';
    await page.route('**/*', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/widget.js') return route.fulfill({ contentType: 'text/javascript', body: script });
      if (path === '/api/v2/widget/chat')
        return route.fulfill({
          contentType: 'text/event-stream',
          body: `data: ${JSON.stringify({ type: 'text-delta', delta: example })}\n\n`
        });
      return route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html>
        <style>body{background:#101513}context7-widget{--c7-accent:#7cffb2;--c7-accent-contrast:#101513}</style>
        <body><script src="/widget.js" data-library="${library}" data-welcome-message="What are you building with the SDK?"
          data-width="400" data-height="540" ${attrs}></script>`
      });
    });
    await page.goto('http://127.0.0.1/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    await page.keyboard.insertText('How do I fetch the second page?');
    const reply = page.waitForResponse('**/api/v2/widget/chat');
    await page.keyboard.press('Enter');
    await reply;
    await page.waitForTimeout(250);
    await page.mouse.click(520, 152);
    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    for (const value of ['limit', 'list()'])
      assert.ok(
        nodes.some((node) => node.name?.value.includes(value)),
        'Missing example code'
      );
    const panel = await page.screenshot({ clip: { x: 460, y: 70, width: 440, height: 570 } });
    panels.push(
      `<div><strong>${enhanced ? 'DeSource' : 'Context7'}</strong>${enhanced ? 'Glass preset · dark' : 'Official script'}<img src="data:image/png;base64,${panel.toString('base64')}"></div>`
    );
    await page.unrouteAll();
  }
  await page.setViewportSize({ width: 880, height: 622 });
  await page.setContent(`<style>
    body{display:flex;margin:0;background:#101513;color:#b8c4bc;font:15px system-ui}
    div{width:440px;padding-top:22px}strong{font-size:21px;line-height:28px;color:#f7f2e8;margin:0 12px 0 20px}
    div+div strong{color:#7cffb2}img{display:block;width:100%}
  </style>${panels.join('')}`);
  const screenshot = await page.screenshot();
  await page.close();
  return screenshot;
}
