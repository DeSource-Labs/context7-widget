import { expect, type Page, type Response } from '@playwright/test';
import { test } from './fixtures';

/** Exercise the same deferred component contract against production bundles. */
export function testLazyContext7Widget(path = '/lazy.html'): void {
  test('defers renderer and styles until keyboard activation, then preserves the mounted widget', async ({ page }) => {
    const assets: Promise<string>[] = [];
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const captureAsset = (response: Response) => {
      if (/javascript|css/.test(response.headers()['content-type'] ?? '')) assets.push(response.text());
    };
    page.on('response', captureAsset);
    await page.route('https://context7.com/api/v2/widget/chat', (route) =>
      route.fulfill({
        contentType: 'text/event-stream',
        body: 'data: {"type":"text-delta","delta":"Retained answer."}\n\ndata: [DONE]\n\n'
      })
    );

    await page.goto(path);
    await page.waitForLoadState('networkidle');
    page.off('response', captureAsset);
    const initialAssets = (await Promise.all(assets)).join('\n');
    expect(initialAssets).not.toContain('c7-code-header');
    expect(initialAssets).not.toContain('.context7-widget');
    expect(await hasWidgetStyles(page)).toBe(false);
    await expect(page.locator('.context7-widget')).toHaveCount(0);

    const trigger = page.locator('#docs-help');
    await trigger.focus();
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect.poll(() => hasWidgetStyles(page)).toBe(true);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('textbox').fill('Remember this question');
    await page.getByRole('button', { name: 'Send question', exact: true }).click();
    await expect(dialog).toContainText('Retained answer.');
    await page.getByRole('textbox').fill('Keep this draft');
    await page.getByRole('button', { name: 'Close chat', exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    const repeatedScripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') repeatedScripts.push(request.url());
    });
    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Remember this question');
    await expect(dialog).toContainText('Retained answer.');
    await expect(page.getByRole('textbox')).toHaveValue('Keep this draft');
    expect(repeatedScripts).toEqual([]);
    await expect(page.locator('.context7-widget')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('reports a failed chunk and recovers after reloading', async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await page.route('**/*.js', (route) => route.abort());
    await page.locator('#docs-help').click();
    await expect(page.getByRole('alert')).toContainText('Docs could not load.');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.unroute('**/*.js');
    await page.getByRole('button', { name: 'Reload page' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.locator('#docs-help').click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
}

async function hasWidgetStyles(page: Page): Promise<boolean> {
  return page.evaluate(() =>
    [...document.styleSheets].some((sheet) =>
      [...sheet.cssRules].some((rule) => rule.cssText.includes('.context7-widget'))
    )
  );
}
