import { $fetch, createPage, setup, url } from '@nuxt/test-utils/e2e';
import { describe, expect, it } from 'vitest';
import { getFixtureRoot } from './utils';

await setup({ browser: true, rootDir: getFixtureRoot('../fixtures/lazy', import.meta.url) });

describe('deferred Nuxt widget', () => {
  it('keeps programmatically mounted widgets styled when lazy mode is enabled', async () => {
    const page = await createPage('/programmatic');
    try {
      await page.getByRole('button', { name: 'Open programmatic widget' }).click();
      const panel = page.locator('dialog');
      await panel.waitFor({ state: 'visible' });
      expect(await panel.evaluate((element) => getComputedStyle(element).position)).toBe('fixed');
    } finally {
      await page.close();
    }
  });

  it('does not prefetch panel CSS and loads a styled panel on the first keyboard activation', async () => {
    const html = await $fetch<string>('/');
    expect(html).toContain('data-c7-deferred');
    expect(html).not.toMatch(/<link[^>]+rel="prefetch"[^>]+styled-component/);
    const page = await createPage();
    const styles: Promise<string>[] = [];
    const errors: string[] = [];
    page.on('response', (response) => {
      if (response.url().endsWith('.css')) styles.push(response.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.goto(url('/'), { waitUntil: 'networkidle' });
      expect(await page.locator('dialog').count()).toBe(0);
      expect((await Promise.all(styles)).some((css) => css.includes('.c7-panel'))).toBe(false);
      const trigger = page.getByRole('button', { name: 'Ask docs' });
      await trigger.focus();
      await trigger.press('Enter');
      const panel = page.locator('dialog');
      await panel.waitFor({ state: 'visible' });
      expect((await Promise.all(styles)).some((css) => css.includes('.c7-panel'))).toBe(true);
      expect(await panel.evaluate((element) => getComputedStyle(element).position)).toBe('fixed');
      expect(await trigger.getAttribute('aria-expanded')).toBe('true');
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
      expect(await trigger.getAttribute('aria-expanded')).toBe('false');
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  });
});
