import { expect, type Locator, type Page } from '@playwright/test';
import { test } from './fixtures';

type Context7WidgetSelectors = {
  accent: string;
  backdrop: string;
  closeOutside: string;
  eventLog: string;
  externalTrigger: string;
  panelHeight: string;
  panelWidth: string;
  position: string;
  preset: string;
  programmaticSend: string;
  theme: string;
  triggerMode: string;
  widget: string;
};

const CONTEXT7_CHAT_ENDPOINT = 'https://context7.com/api/v2/widget/chat';

export function testContext7WidgetDemo(containerSelector: string, selectors: Context7WidgetSelectors): void {
  test.describe('Context7Widget demo', () => {
    let browserErrors: string[] = [];
    let container: Locator;
    let widget: Locator;

    test.beforeEach(async ({ page }) => {
      browserErrors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') browserErrors.push(message.text());
      });
      page.on('pageerror', (error) => browserErrors.push(error.message));
      await mockContext7Chat(page);
      await page.goto('/');

      container = page.locator(containerSelector);
      widget = container.locator(selectors.widget);
    });

    test.afterEach(() => {
      expect(browserErrors).toEqual([]);
    });

    test('renders managed trigger and opens the anchored panel', async () => {
      const trigger = container.locator('.context7-widget-trigger');

      await expect(panel(widget)).toHaveJSProperty('tagName', 'DIALOG');
      await expect(panel(widget)).toHaveJSProperty('open', false);
      await expect(widget.getByRole('dialog')).toHaveCount(0);
      await expect(trigger).toHaveText(/Ask docs/);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.focus();
      await trigger.press('Enter');

      await expect(panel(widget)).toBeVisible();
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(panel(widget)).toHaveJSProperty('open', true);
      await expect(widget.getByRole('dialog')).toBeVisible();
      const controlledPanelId = await panel(widget).getAttribute('id');
      if (!controlledPanelId) throw new Error('The widget panel must have an id.');
      await expect(trigger).toHaveAttribute('aria-controls', controlledPanelId);
      await expect(widget.getByRole('textbox', { name: 'Ask a documentation question' })).toBeFocused();
      await expect(container.locator(selectors.eventLog)).toContainText('open:1');

      await widget.getByRole('button', { name: 'Close chat' }).click();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(panel(widget)).toHaveJSProperty('open', false);
      await expect(widget.getByRole('dialog')).toHaveCount(0);
    });

    test('expands without dropping the draft, then restores before closing', async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 860 });
      await container.locator('.context7-widget-trigger').click();
      const input = widget.getByRole('textbox');
      await input.fill('How do I install this?');
      const expand = widget.getByRole('button', { name: 'Expand chat' });
      await expand.click();
      await expect(panel(widget)).toHaveAttribute('aria-modal', 'true');
      await expect(widget.locator('dialog:modal')).toBeVisible();
      await expect(widget.getByRole('button', { name: 'Restore chat size' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(expand).toBeFocused();
      await expect(panel(widget)).toHaveAttribute('aria-modal', 'false');
      await expect(input).toHaveValue('How do I install this?');
      const footer = widget.locator('[part="footer"]');
      await expect(footer.locator('a')).toHaveText(['Powered by', 'Enhanced by']);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(widget.locator('[part="expand-button"]')).toBeHidden();
      await expect(footer.locator('a')).toHaveText(['Powered by', 'Enhanced by']);
      await expect(footer.getByRole('link', { name: 'Powered by Context7' })).toBeVisible();
      await expect(footer.getByRole('link', { name: 'Enhanced by DeSource Labs' })).toBeVisible();
      await expect(input).toHaveValue('How do I install this?');
    });

    test('applies the accent to both launchers and uses a distinct Brutalist edge', async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 860 });
      await container.locator(selectors.theme).selectOption('dark');
      await container.locator(selectors.preset).selectOption('brutalist');
      await container.locator(selectors.accent).fill('#ff6f91');
      // The script demo supplies an external element. Native packages render a managed button.
      const managed = widget.locator('.context7-widget-trigger');
      if (await managed.count()) await expect(managed).toHaveCSS('background-color', 'rgb(255, 111, 145)');
      await container.locator(selectors.triggerMode).selectOption('built-in');
      const launcher = widget.locator('[part~="launcher"]');
      await expect(launcher).toHaveCSS('background-color', 'rgb(255, 111, 145)');
      await launcher.click();
      await expect(panel(widget)).toHaveCSS('box-shadow', /255, 111, 145/);
      await expect(panel(widget)).not.toHaveCSS('border-top-color', 'rgb(255, 111, 145)');
      await expect(panel(widget)).not.toHaveCSS('border-top-color', 'rgb(255, 255, 255)');
      await expect(widget.getByRole('button', { name: 'Send question' })).toHaveText('');
    });

    test('updates public attributes from demo controls', async () => {
      await container.locator(selectors.theme).selectOption('dark');
      await container.locator(selectors.preset).selectOption('terminal');
      await container.locator(selectors.position).selectOption('center');
      await container.locator(selectors.panelWidth).fill('520px');
      await container.locator(selectors.panelHeight).fill('500px');
      await container.locator(selectors.accent).fill('#ff6f91');

      await expect(widget).toHaveAttribute('theme', 'dark');
      await expect(widget).toHaveAttribute('preset', 'terminal');
      await expect(widget).toHaveAttribute('position', 'center');
      await expect(widget).toHaveAttribute('panel-width', '520px');
      await expect(widget).toHaveAttribute('panel-height', '500px');
      await expect(widget).toHaveAttribute('color', '#ff6f91');
    });

    test('uses an external trigger id without rendering the managed trigger', async () => {
      await container.locator(selectors.triggerMode).selectOption('external');

      await expect(container.locator('.context7-widget-trigger')).toHaveCount(0);
      await expect(widget).toHaveAttribute('custom-trigger', '#demo-external-trigger');

      await container.locator(selectors.externalTrigger).click();

      await expect(panel(widget)).toBeVisible();
    });

    for (const [mode, selector] of [
      ['managed', '.context7-widget-trigger'],
      ['external', selectors.externalTrigger],
      ['built-in', '[part~="launcher"]']
    ] as const) {
      test(`opens inline without moving focus and returns focus to the ${mode} trigger on close`, async () => {
        await container.locator(selectors.triggerMode).selectOption(mode);
        const position = container.locator(selectors.position);
        await position.focus();
        await position.selectOption('inline');
        await expect(panel(widget)).toBeVisible();
        await expect(position).toBeFocused();
        await widget.getByRole('button', { name: 'Close chat' }).press('Enter');
        await expect(panel(widget)).toBeHidden();
        await expect(container.locator(selector)).toBeFocused();
      });
    }

    test('returns focus to the built-in launcher after Escape', async () => {
      await container.locator(selectors.triggerMode).selectOption('built-in');
      const launcher = widget.locator('[part~="launcher"]');
      await launcher.focus();
      await launcher.press('Enter');
      const input = widget.getByRole('textbox', { name: 'Ask a documentation question' });
      await expect(input).toBeFocused();
      await input.press('Escape');
      await expect(launcher).toBeFocused();
    });

    test('sends questions, renders streamed answer text, and reports events', async () => {
      await container.locator(selectors.programmaticSend).click();

      await expect(panel(widget)).toContainText('Mocked Context7 answer.');
      await expect(container.locator(selectors.eventLog)).toContainText('question:1');
      await expect(container.locator(selectors.eventLog)).toContainText('firstToken:1');
      await expect(container.locator(selectors.eventLog)).toContainText('answerComplete:1');
      await expect(container.locator(selectors.eventLog)).toContainText('toolCall:1');
      await expect(container.locator(selectors.eventLog)).toContainText('toolResult:1');
      const results = widget.getByRole('region', { name: 'Documentation search results' });
      await expect(results).toHaveCount(0);
      await widget.locator('.c7-tool-toggle').click();
      await expect(results).toHaveJSProperty('tagName', 'SECTION');
      await expect(results).toContainText('"ok": true');
      await widget.locator('.c7-tool-toggle').click();
      await expect(results).toHaveCount(0);
    });

    test('keeps both copy highlights and focus rings inside their 32px targets', async ({ page }) => {
      await container.locator(selectors.programmaticSend).click();
      // Enter keyboard navigation mode even where Tab skips buttons.
      await page.keyboard.press('Tab');
      for (const part of ['code-copy', 'answer-copy']) {
        const copy = widget.locator(`[part="${part}"]`);
        await copy.hover();
        await expect(copy).toHaveCSS('background-clip', 'content-box');
        await expect(copy).toHaveCSS('padding-top', '3px');
        await expect(copy).toHaveCSS('height', '32px');
        await expect(copy).toHaveCSS('width', '32px');
        await copy.focus();
        await expect(copy).toHaveCSS('outline-style', 'solid');
        await expect(copy).toHaveCSS('outline-offset', '-4px');
      }
    });

    test('copies only explicit actions and suppresses repeated writes until feedback resets', async ({ page }) => {
      await page.evaluate(() => {
        const context = window as Window & { __context7Copies?: string[] };
        context.__context7Copies = [];
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText(value: string) {
              context.__context7Copies?.push(value);
              return Promise.resolve();
            }
          }
        });
      });
      await container.locator(selectors.programmaticSend).click();

      const answer = widget.locator('.c7-message--assistant').last();
      const answerCopy = answer.locator('.c7-copy-answer');
      const codeCopy = answer.locator('[data-c7-copy-code]');

      await answer.locator('p').click();
      await expect.poll(() => copiedValues(page)).toEqual([]);

      await answerCopy.click();
      await expect(answerCopy).toHaveAttribute('aria-label', 'Copied');
      await answerCopy.click({ force: true });
      await expect
        .poll(() => copiedValues(page))
        .toEqual(['Mocked Context7 answer.\n\n```ts\nconst ready = true;\n```']);

      await codeCopy.click();
      await expect(codeCopy).toHaveAttribute('aria-label', 'Copied');
      await codeCopy.click({ force: true });
      await expect
        .poll(() => copiedValues(page))
        .toEqual(['Mocked Context7 answer.\n\n```ts\nconst ready = true;\n```', 'const ready = true;']);

      await expect(answerCopy).toHaveAttribute('aria-label', 'Copy answer');
      await expect(codeCopy).toHaveAttribute('aria-label', 'Copy code');
    });

    test('keeps the Retry focus ring clear of the error text', async ({ page }) => {
      await page.route(
        CONTEXT7_CHAT_ENDPOINT,
        (route) => route.fulfill({ contentType: 'text/event-stream', body: 'data: {"type":"error"}\n' }),
        { times: 1 }
      );
      await container.locator(selectors.programmaticSend).click();
      const retry = widget.getByRole('button', { name: 'Retry' });
      await page.keyboard.press('Tab');
      await retry.focus();
      await expect(retry).toHaveCSS('outline-style', 'solid');
      const gap = await retry.evaluate((button) => {
        const style = getComputedStyle(button);
        const ring = Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset);
        const text = button.previousElementSibling!.getBoundingClientRect();
        return button.getBoundingClientRect().top - ring - text.bottom;
      });
      expect(gap).toBeGreaterThanOrEqual(4);
      await retry.press('Enter');
      await expect(panel(widget)).toContainText('Mocked Context7 answer.');
    });

    test('offers an enabled Stop action that aborts without an error event', async ({ page }) => {
      await page.evaluate((endpoint) => {
        const originalFetch = window.fetch;
        window.fetch = (input, init) => {
          const url = input instanceof Request ? input.url : input.toString();
          if (url !== endpoint) return originalFetch(input, init);

          return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), {
              once: true
            });
          });
        };
      }, CONTEXT7_CHAT_ENDPOINT);

      await container.locator(selectors.programmaticSend).click();
      const stop = widget.getByRole('button', { name: 'Stop response' });
      const typing = widget.getByRole('status', { name: 'Context7 is responding' });
      await expect(typing).toHaveJSProperty('tagName', 'OUTPUT');
      await expect(typing).toHaveCSS('display', 'flex');
      await expect(stop).toBeEnabled();
      await expect(stop).toHaveText('');
      await stop.click();

      await expect(widget.getByRole('button', { name: 'Send question' })).toHaveText('');
      await expect(container.locator(selectors.eventLog)).toContainText('error:0');
      await expect(typing).toHaveCount(0);
    });

    test('closes when clicking outside if the option is enabled', async ({ page }) => {
      await container.locator('.context7-widget-trigger').click();
      await expect(panel(widget)).toBeVisible();

      await page.mouse.click(8, 8);

      await expect(panel(widget)).not.toBeVisible();
      await expect(container.locator(selectors.eventLog)).toContainText('close:1');
    });

    test('shows backdrop for centered modal-style usage', async () => {
      await container.locator(selectors.position).selectOption('center');
      await container.locator(selectors.backdrop).check();
      await container.locator('.context7-widget-trigger').click();

      await expect(widget).toHaveAttribute('open', /^(?:true)?$/);
      await expect(widget).toHaveAttribute('backdrop-active', '');
      await expect(panel(widget)).toBeVisible();

      await expect
        .poll(() =>
          widget.evaluate((element) => {
            const backdrop =
              element.shadowRoot?.querySelector('[part~="backdrop"]') ?? element.querySelector('[part~="backdrop"]');
            if (!(backdrop instanceof HTMLElement)) return false;
            const styles = window.getComputedStyle(backdrop);
            return styles.visibility === 'visible' && styles.pointerEvents === 'auto';
          })
        )
        .toBe(true);
    });

    test('isolates chat keyboard events while preserving typing, submission, and dismissal', async ({ page }) => {
      const trigger = container.locator('.context7-widget-trigger');
      await trigger.focus();
      await trigger.press('Enter');
      const input = widget.getByRole('textbox', { name: 'Ask a documentation question' });
      await widget.evaluate((element) => {
        const context = window as Window & { __context7HostKeys?: string[] };
        context.__context7HostKeys = [];
        for (const type of ['keydown', 'keyup', 'keypress']) {
          const onHostKey = (event: Event) => {
            const key = (event as KeyboardEvent).key;
            if (key === '/' || (type === 'keydown' && key === 'Escape')) {
              context.__context7HostKeys?.push(`${type}:${key}`);
            }
          };
          // A native parent below the framework root catches late delegated guards.
          element.parentElement?.addEventListener(type, onHostKey);
          document.addEventListener(type, onHostKey);
        }
      });

      await input.press('/');
      await expect(input).toHaveValue('/');
      await input.press('Shift+Enter');
      await expect(input).toHaveValue('/\n');
      await input.press('a');
      await input.press('Enter');
      await expect(panel(widget)).toContainText('Mocked Context7 answer.');
      expect(await widget.locator('.c7-message--user').innerText()).toBe('/\na');
      await expect(container.locator(selectors.eventLog)).toContainText('question:1');

      await input.press('Escape');
      await expect(panel(widget)).not.toBeVisible();
      await expect(trigger).toBeFocused();
      const hostKeys = await page.evaluate(
        () => (window as Window & { __context7HostKeys?: string[] }).__context7HostKeys
      );
      expect(hostKeys).toEqual([]);

      await trigger.press('/');
      expect(
        await page.evaluate(() => (window as Window & { __context7HostKeys?: string[] }).__context7HostKeys)
      ).toEqual(['keydown:/', 'keydown:/', 'keypress:/', 'keypress:/', 'keyup:/', 'keyup:/']);
    });

    test('keeps centered-dialog focus inside the panel', async ({ page }) => {
      await container.locator(selectors.position).selectOption('center');
      await container.locator('.context7-widget-trigger').click();

      const firstControl = widget.locator('header button:visible').first();
      const input = widget.getByRole('textbox', { name: 'Ask a documentation question' });
      const brandingLinks = widget.locator('[part~="footer"] a');
      const lastLink = brandingLinks.last();
      await expect(input).toBeFocused();
      await lastLink.focus();
      await page.keyboard.press('Tab');
      await expect(firstControl).toBeFocused();

      await page.keyboard.press('Shift+Tab');
      await expect
        .poll(() =>
          lastLink.evaluate((element) => {
            const root = element.getRootNode();
            return 'activeElement' in root && root.activeElement === element;
          })
        )
        .toBe(true);
    });

    test('keeps the first line stable and only scrolls at the input height limit', async () => {
      await container.locator('.context7-widget-trigger').click();
      const input = widget.getByRole('textbox', { name: 'Ask a documentation question' });
      const expectSize = (height: number, scrollable = false) =>
        expect
          .poll(() =>
            input.evaluate((element: HTMLTextAreaElement) => ({
              height: element.offsetHeight,
              scrollable: element.scrollHeight > element.clientHeight
            }))
          )
          .toEqual({ height, scrollable });

      await expectSize(42);
      await input.press('a');
      await expectSize(42);
      await input.fill('one\ntwo');
      await expectSize(62);
      await input.fill('one\ntwo\nthree');
      await expectSize(82);
      await input.fill('A long question that wraps across several lines. '.repeat(10));
      await expectSize(84, true);
      await input.clear();
      await expectSize(42);

      await input.fill('first line\nsecond line');
      await expectSize(62);
      await input.press('Enter');
      await expect(input).toHaveValue('');
      await expectSize(42);
    });

    test('respects custom line height and borders from the first keystroke', async () => {
      await container.locator('.context7-widget-trigger').click();
      const input = widget.getByRole('textbox', { name: 'Ask a documentation question' });
      await input.evaluate((element) => {
        element.style.lineHeight = '21px';
        element.style.borderWidth = '2px';
      });

      await expect(input).toHaveJSProperty('offsetHeight', 45);
      await input.press('a');
      await expect(input).toHaveJSProperty('offsetHeight', 45);
      await input.fill('one\ntwo');
      await expect(input).toHaveJSProperty('offsetHeight', 66);
    });

    test('keeps mobile inputs at a zoom-safe font size', async ({ page }) => {
      await page.setViewportSize({ height: 844, width: 390 });
      await container.locator('.context7-widget-trigger').click();

      const input = widget.getByRole('textbox', { name: 'Ask a documentation question' });
      await expect(input).toHaveCSS('font-size', '16px');
    });

    test('fits a large corner panel on desktop and turns it into a full-width mobile sheet', async ({ page }) => {
      await page.setViewportSize({ height: 680, width: 760 });
      await container.locator(selectors.position).selectOption('bottom-left');
      await container.locator(selectors.panelWidth).fill('1200px');
      await container.locator(selectors.panelHeight).fill('1200px');
      await container.locator('.context7-widget-trigger').click();
      await expect(panel(widget)).toBeInViewport({ ratio: 1 });

      await page.setViewportSize({ height: 844, width: 390 });
      await expect(panel(widget)).toHaveCSS('width', '390px');
      await expect(panel(widget)).toBeInViewport({ ratio: 1 });
    });
  });
}

async function mockContext7Chat(page: Page): Promise<void> {
  await page.route(CONTEXT7_CHAT_ENDPOINT, async (route) => {
    await route.fulfill({
      body: [
        'data: {"type":"tool-input-available","toolCallId":"tool-1","toolName":"search","input":{"query":"demo"}}\n',
        'data: {"type":"tool-output-available","toolCallId":"tool-1","output":{"ok":true}}\n',
        'data: {"type":"text-delta","delta":"Mocked "}\n',
        'data: {"type":"text-delta","delta":"Context7 answer.\\n\\n```ts\\nconst ready = true;\\n```"}\n',
        'data: [DONE]\n'
      ].join(''),
      contentType: 'text/event-stream',
      status: 200
    });
  });
}

function copiedValues(page: Page): Promise<string[]> {
  return page.evaluate(() => [...((window as Window & { __context7Copies?: string[] }).__context7Copies ?? [])]);
}

function panel(widget: Locator): Locator {
  return widget.locator('[part~="panel"]');
}
