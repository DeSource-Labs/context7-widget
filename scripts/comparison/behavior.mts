import type { Page } from '@playwright/test';
import { library } from './fixtures.mts';

const code = 'const items = await sdk.list({\n  page: 2,\n  limit: 10\n})';
export const example = `Pass a **page number** to \`list()\`.\n\n\`\`\`ts\n${code}\n\`\`\``;

// Lighthouse and Playwright cannot inspect controls inside a closed shadow root.
export function exposeShadowRoot() {
  const { Element } = globalThis;
  const attach = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (options) {
    return attach.call(this, { ...options, mode: 'open' });
  };
}

export async function checkBehavior(page: Page, url: string, native: boolean): Promise<Record<string, boolean>> {
  if (native) await page.addInitScript(exposeShadowRoot);

  const answer = 'Read the next page. '.repeat(80) + example;
  const requests: string[] = [];
  await page.route('**/api/v2/widget/chat', (route) => {
    const request = route.request().postDataJSON();
    if (request.libraryName !== library) throw new Error(`Unexpected library on ${url}: ${request.libraryName}`);
    requests.push(request.messages.at(-1).content);
    if (requests.length === 2) return route.fulfill({ status: 503, json: { message: 'Temporary outage' } });
    const delta = requests.length === 1 ? answer : 'Service restored';
    return route.fulfill({
      contentType: 'text/event-stream',
      body: `data: ${JSON.stringify({ type: 'text-delta', delta })}\n\ndata: [DONE]\n\n`
    });
  });

  await page.goto(url);
  const button = (name: string) => page.getByRole('button', { name, exact: true }).last();
  const launcher = button(native ? 'Open chat' : 'Ask Docs AI');
  const input = page.getByRole('textbox');
  await launcher.click();
  await input.fill('How do I paginate?');
  await input.press('Shift+Enter');
  await page.keyboard.insertText('Using TypeScript.');
  await input.press('Enter');
  const snippet = page.locator('pre code').filter({ hasText: 'sdk.list' });
  await snippet.waitFor();
  // Wait for four successive frames so rendering and sticky scrolling finish before the next click.
  const follows = await page.locator('.c7-messages').evaluate(async (el) => {
    for (let i = 0; i < 4; i++) await new Promise(globalThis.requestAnimationFrame);
    const overflow = el.scrollHeight - el.clientHeight;
    return overflow > 0 && overflow - el.scrollTop <= 2;
  });
  const indentation = (await snippet.innerText()).trim() === code;
  const multiline = requests[0] === 'How do I paginate?\nUsing TypeScript.';

  // Verify the exact clipboard payload without touching the user's clipboard.
  const clipboard = await page.evaluateHandle(() => {
    const writes: string[] = [];
    const clipboard = {
      writeText(text: string) {
        writes.push(text);
        return Promise.resolve();
      }
    };
    Object.defineProperty(navigator, 'clipboard', { value: clipboard });
    return writes;
  });
  async function copies(name: string, expected: string) {
    if (!(await button(name).isVisible())) return false;
    await button(name).click();
    return (await clipboard.evaluate((writes) => writes.pop())) === expected;
  }
  const copyCode = await copies('Copy code', code);
  const copyAnswer = await copies('Copy answer', answer);

  await input.fill('What next?');
  await input.press('Enter');
  await page.getByText('Temporary outage').waitFor();
  const retryButton = button('Retry');
  if (await retryButton.isVisible()) {
    await retryButton.click();
    await page.getByText('Service restored').waitFor();
  }
  const retry = requests[1] === 'What next?' && requests[2] === requests[1];

  await input.press('Escape');
  const closed = await input.waitFor({ state: 'hidden', timeout: 1000 }).then(
    () => true,
    () => false
  );
  const escape = closed && (await launcher.evaluate((el) => el.matches(':focus')));
  if (closed) await launcher.click();

  // Keep one response open after its first chunk so Stop never races a timer.
  const stream = await page.evaluateHandle(() => {
    const state = { aborted: false };
    const fetch = globalThis.fetch;
    globalThis.fetch = (input, init) => {
      const url = input instanceof Request ? input.url : input.toString();
      if (!url.endsWith('/api/v2/widget/chat')) return fetch(input, init);
      const signal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('data: {"type":"text-delta","delta":"Partial reply"}\n\n'));
          signal?.addEventListener('abort', () => {
            state.aborted = true;
            controller.error(signal.reason);
          });
        }
      });
      return Promise.resolve(new Response(body));
    };
    return state;
  });
  await input.fill('Show an example.');
  await input.press('Enter');
  const partial = page.getByText('Partial reply', { exact: true });
  await partial.waitFor();
  const stopButton = button('Stop response');
  if (await stopButton.isVisible()) await stopButton.click();
  const stop =
    (await stream.evaluate((state) => state.aborted)) && (await partial.isVisible()) && (await input.isEnabled());
  return { multiline, indentation, follows, copyCode, copyAnswer, retry, escape, stop };
}
