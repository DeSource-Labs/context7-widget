import { afterEach, describe, expect, it, vi } from 'vitest';
import { Context7WidgetElement, defineContext7Widget, mountContext7Widget } from '@src/index';
import { setDocumentClientSize, setElementRect, setElementSize, setViewportSize } from '@common/tests/unit/dom';
import { createSseStream } from '@common/tests/unit/stream';

describe('Context7WidgetElement', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('registers a global API and sends questions', async () => {
    defineContext7Widget();

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(createSseStream(['data: {"type":"text-delta","delta":"Use the app router."}\n'])))
    );

    const questions: string[] = [];
    document.addEventListener('c7:question', (event) => {
      questions.push((event as CustomEvent).detail.question);
    });

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    document.body.append(widget);

    await window.Context7Widget?.send('How do layouts work?');

    expect(questions).toEqual(['How do layouts work?']);
    expect(window.Context7Widget?.isOpen()).toBe(true);
    expect(widget.shadowRoot?.textContent).toContain('Use the app router.');
  });

  it.each(['inline', 'anchor'] as const)('restores %s focus to the trigger that replaces the launcher', (position) => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    const widget = mountContext7Widget({ defaultOpen: false, library: '/owner/repo', position });
    const launcher = widget.shadowRoot!.querySelector<HTMLButtonElement>('.c7-launcher')!;
    launcher.focus();
    launcher.click();
    widget.addEventListener('c7:close', () => {
      widget.customTrigger = trigger;
    });
    widget.close();
    expect(document.activeElement).toBe(trigger);
  });

  it('skips inline focus restoration when the close listener reopens the panel', () => {
    const trigger = document.createElement('button');
    document.body.append(trigger);
    const widget = mountContext7Widget({ customTrigger: trigger, library: '/owner/repo', position: 'inline' });
    const focus = vi.spyOn(trigger, 'focus');
    widget.addEventListener('c7:close', () => widget.open());
    widget.close();
    expect(focus).not.toHaveBeenCalled();
  });

  it('supports custom trigger clicks', () => {
    defineContext7Widget();

    const trigger = document.createElement('button');
    trigger.id = 'ask';
    document.body.append(trigger);

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('custom-trigger', 'ask');
    document.body.append(widget);

    trigger.click();

    expect(widget.hasAttribute('open')).toBe(true);
  });

  it('keeps the launcher reachable until a selector custom trigger binds', async () => {
    defineContext7Widget();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('custom-trigger', '#late-ask');
    document.body.append(widget);

    const launcher = widget.shadowRoot?.querySelector<HTMLButtonElement>('[data-c7-launcher]');
    expect(widget.hasAttribute('custom-trigger-active')).toBe(false);
    expect(warn).toHaveBeenCalledWith(
      '[Context7 Widget] Custom trigger selector was not found: #late-ask. Keeping the built-in launcher visible.'
    );

    launcher?.click();
    expect(widget.hasAttribute('open')).toBe(true);

    const trigger = document.createElement('button');
    trigger.id = 'late-ask';
    document.body.append(trigger);

    await vi.waitFor(() => expect(widget.hasAttribute('custom-trigger-active')).toBe(true));
    trigger.click();
    expect(widget.hasAttribute('open')).toBe(false);
  });

  it('measures the conversation only after the question and typing indicator are both present', async () => {
    defineContext7Widget();
    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    const messages = widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-messages]');
    if (!messages) throw new Error('Expected the widget message viewport.');
    const measure = vi.fn(() => 500);
    Object.defineProperty(messages, 'scrollHeight', { get: measure });
    document.body.append(widget);
    expect(measure).not.toHaveBeenCalled();

    vi.stubGlobal('fetch', async () => new Response(createSseStream(['data: {"type":"text-delta","delta":"Done"}\n'])));
    const pending = widget.send('How do layouts work?');
    expect(measure).toHaveBeenCalledTimes(1);
    expect(messages.querySelector('.c7-typing')).not.toBeNull();
    await pending;
    expect(messages.scrollTop).toBe(500);
    widget.reset();
    expect(messages.scrollTop).toBe(0);
  });

  it('keeps streaming pinned only while the reader remains near the latest message', async () => {
    defineContext7Widget();
    const encoder = new TextEncoder();
    let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            new ReadableStream<Uint8Array>({
              start(controller) {
                stream = controller;
              }
            })
          )
      )
    );

    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.setAttribute('library', '/vercel/next.js');
    document.body.append(widget);
    const messages = widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-messages]');
    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    if (!messages || !panel) throw new Error('Expected the widget message viewport and panel.');
    Object.defineProperties(messages, {
      clientHeight: { configurable: true, value: 200 },
      scrollHeight: { configurable: true, value: 1_000 }
    });
    const busyChanges: MutationRecord[] = [];
    const observer = new MutationObserver((records) => busyChanges.push(...records));
    observer.observe(panel, { attributeFilter: ['aria-busy'], attributeOldValue: true });

    const pending = widget.send('Stream a long answer');
    await vi.waitFor(() => expect(stream).toBeDefined());
    messages.scrollTop = 100;
    messages.dispatchEvent(new Event('scroll'));
    stream?.enqueue(encoder.encode('data: {"type":"text-delta","delta":"First"}\n'));
    await vi.waitFor(() => expect(widget.shadowRoot?.textContent).toContain('First'));
    expect(messages.scrollTop).toBe(100);

    messages.scrollTop = 790;
    messages.dispatchEvent(new Event('scroll'));
    stream?.enqueue(encoder.encode('data: {"type":"text-delta","delta":" second"}\n'));
    await vi.waitFor(() => expect(widget.shadowRoot?.textContent).toContain('First second'));
    expect(messages.scrollTop).toBe(1_000);

    stream?.close();
    await pending;
    observer.disconnect();
    expect(busyChanges.map(({ oldValue }) => oldValue)).toEqual(['false', 'true']);
    expect(panel.getAttribute('aria-busy')).toBe('false');
  });

  it('fails open again when a bound selector trigger is removed', async () => {
    defineContext7Widget();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    const trigger = document.createElement('button');
    trigger.id = 'removable-ask';
    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('custom-trigger', '#removable-ask');
    document.body.append(trigger, widget);

    expect(widget.hasAttribute('custom-trigger-active')).toBe(true);
    trigger.remove();

    await vi.waitFor(() => expect(widget.hasAttribute('custom-trigger-active')).toBe(false));
    widget.shadowRoot?.querySelector<HTMLButtonElement>('[data-c7-launcher]')?.click();

    expect(widget.hasAttribute('open')).toBe(true);
  });

  it('accepts an Element customTrigger option through the custom element property', () => {
    defineContext7Widget();

    const trigger = document.createElement('button');
    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.customTrigger = trigger;
    widget.setAttribute('library', '/vercel/next.js');
    document.body.append(trigger, widget);

    expect(widget.hasAttribute('custom-trigger-active')).toBe(true);
    expect(widget.hasAttribute('custom-trigger')).toBe(false);

    trigger.click();
    expect(widget.hasAttribute('open')).toBe(true);
  });

  it('localizes static text and safely rebinds connected trigger options while open', () => {
    defineContext7Widget();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.setAttribute('library', '/vercel/next.js');
    document.body.append(widget);
    widget.open();

    widget.labels = { close: 'Dismiss docs', sendQuestion: 'Ask now' };
    expect(widget.labels.close).toBe('Dismiss docs');
    expect(widget.shadowRoot?.querySelector('[data-c7-close]')?.getAttribute('aria-label')).toBe('Dismiss docs');
    expect(widget.shadowRoot?.querySelector('[data-c7-send]')?.getAttribute('aria-label')).toBe('Ask now');

    const detachedTrigger = document.createElement('button');
    widget.customTrigger = detachedTrigger;
    widget.customTrigger = detachedTrigger;
    expect(widget.customTrigger).toBe(detachedTrigger);
    expect(warn).toHaveBeenCalledWith(
      '[Context7 Widget] Custom trigger element is not connected. Keeping the built-in launcher visible.'
    );

    widget.customTrigger = '[';
    expect(warn).toHaveBeenCalledWith('[Context7 Widget] Invalid custom trigger selector: [');

    widget.labels = null;
    expect(widget.labels.close).toBe('Close chat');
  });

  it('closes when clicking outside by default', () => {
    defineContext7Widget();

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    document.body.append(widget);

    (widget as HTMLElement & { open: () => void }).open();
    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, composed: true }));

    expect(widget.hasAttribute('open')).toBe(false);
  });

  it('supports center backdrop and preset attributes', () => {
    defineContext7Widget();

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'center');
    widget.setAttribute('preset', 'glass');
    document.body.append(widget);

    (widget as HTMLElement & { open: () => void }).open();

    expect(widget.getAttribute('position')).toBe('center');
    expect(widget.getAttribute('preset')).toBe('glass');
    expect(widget.hasAttribute('backdrop-active')).toBe(true);

    widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-backdrop]')?.click();

    expect(widget.hasAttribute('open')).toBe(false);
  });

  it('synchronizes an open state authored before connection', () => {
    defineContext7Widget();
    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('open', '');

    document.body.append(widget);

    expect(widget.isOpen()).toBe(true);
    expect(widget.shadowRoot?.querySelector('[data-c7-launcher]')?.getAttribute('aria-expanded')).toBe('true');

    widget.close();
    widget.setAttribute('default-open', 'true');
    expect(widget.isOpen()).toBe(true);
  });

  it('keeps dynamic data attributes authoritative over internally reflected styling attributes', () => {
    defineContext7Widget();

    const widget = document.createElement('context7-widget');
    widget.setAttribute('data-library', '/vercel/next.js');
    widget.setAttribute('data-position', 'bottom-left');
    widget.setAttribute('data-preset', 'glass');
    document.body.append(widget);

    expect(widget.getAttribute('position')).toBe('bottom-left');
    expect(widget.getAttribute('preset')).toBe('glass');

    widget.setAttribute('data-position', 'top-right');
    widget.setAttribute('data-preset', 'terminal');

    expect(widget.getAttribute('position')).toBe('top-right');
    expect(widget.getAttribute('preset')).toBe('terminal');

    widget.removeAttribute('data-position');
    widget.removeAttribute('data-preset');

    expect(widget.getAttribute('position')).toBe('bottom-right');
    expect(widget.getAttribute('preset')).toBe('default');
  });

  it('falls back to the latest welcome message when the initial message is removed', () => {
    defineContext7Widget();
    const widget = document.createElement('context7-widget');
    widget.dataset.library = '/owner/repo';
    widget.dataset.welcomeMessage = 'Legacy welcome';
    widget.dataset.initialMessage = 'Current welcome';
    document.body.append(widget);

    widget.dataset.welcomeMessage = 'Updated welcome';
    expect(widget.shadowRoot?.textContent).toContain('Current welcome');
    delete widget.dataset.initialMessage;
    expect(widget.shadowRoot?.textContent).toContain('Updated welcome');
  });

  it('preserves explicitly authored canonical attribute precedence over data aliases', () => {
    defineContext7Widget();

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'top-left');
    widget.setAttribute('data-position', 'bottom-left');
    document.body.append(widget);

    widget.setAttribute('data-position', 'top-right');
    expect(widget.getAttribute('position')).toBe('top-left');
  });

  it('lets presets own the accent color when no color is provided', () => {
    defineContext7Widget();

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('preset', 'neo');
    document.body.append(widget);

    expect(widget.style.getPropertyValue('--c7-accent')).toBe('');

    widget.setAttribute('color', '#123456');
    expect(widget.style.getPropertyValue('--c7-accent')).toBe('#123456');

    widget.removeAttribute('color');
    expect(widget.style.getPropertyValue('--c7-accent')).toBe('');
  });

  it('positions anchor widgets above the opener when there is enough room', async () => {
    defineContext7Widget();
    setViewportSize(1200, 900);

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'anchor');
    document.body.append(widget);

    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    const launcher = widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-launcher]');
    setElementSize(panel, 400, 300);
    setElementRect(launcher, { bottom: 840, height: 56, left: 700, right: 840, top: 784, width: 140 });

    launcher?.click();

    expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('472px');
    expect(widget.style.getPropertyValue('--c7-anchor-max-height')).toBe('760px');

    setElementRect(launcher, { bottom: 156, height: 56, left: 700, right: 840, top: 100, width: 140 });
    window.dispatchEvent(new Event('resize'));

    await vi.waitFor(() => {
      expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('168px');
    });
  });

  it('falls back to document dimensions for zero viewport dimensions', () => {
    defineContext7Widget();
    setViewportSize(0, 0);
    setDocumentClientSize(900, 700);
    vi.stubGlobal(
      'visualViewport',
      Object.assign(new EventTarget(), {
        height: 0,
        offsetLeft: 0,
        offsetTop: 0,
        width: 0
      })
    );

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'anchor');
    document.body.append(widget);

    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    const launcher = widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-launcher]');
    setElementSize(panel, 400, 300);
    setElementRect(launcher, { bottom: 640, height: 56, left: 700, right: 840, top: 584, width: 140 });

    widget.open();

    expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('272px');
    expect(widget.style.getPropertyValue('--c7-anchor-max-height')).toBe('560px');
    expect(widget.style.getPropertyValue('--c7-anchor-max-width')).toBe('876px');
  });

  it('uses the launcher as the anchor when opened programmatically', () => {
    defineContext7Widget();
    setViewportSize(1200, 900);

    const widget = document.createElement('context7-widget');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'anchor');
    document.body.append(widget);

    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    const launcher = widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-launcher]');
    setElementSize(panel, 400, 300);
    setElementRect(launcher, { bottom: 88, height: 48, left: 80, right: 220, top: 40, width: 140 });

    widget.open();

    expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('100px');
  });

  it('positions anchor widgets below the opener when there is not enough room above', () => {
    defineContext7Widget();
    setViewportSize(1200, 900);

    const trigger = document.createElement('button');
    trigger.id = 'ask';
    document.body.append(trigger);

    const widget = document.createElement('context7-widget');
    widget.setAttribute('custom-trigger', '#ask');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'anchor');
    document.body.append(widget);

    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    setElementSize(panel, 400, 300);
    setElementRect(trigger, { bottom: 88, height: 48, left: 80, right: 220, top: 40, width: 140 });

    trigger.click();

    expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('100px');
  });

  it('anchors programmatic opens to the configured external trigger', () => {
    defineContext7Widget();
    setViewportSize(1200, 900);

    const trigger = document.createElement('button');
    trigger.id = 'ask-programmatically';
    document.body.append(trigger);

    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.setAttribute('custom-trigger', '#ask-programmatically');
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'anchor');
    document.body.append(widget);

    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    setElementSize(panel, 400, 300);
    setElementRect(trigger, { bottom: 88, height: 48, left: 80, right: 220, top: 40, width: 140 });

    widget.open();

    expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('100px');
  });

  it('tracks visual viewport and observed element changes while open', async () => {
    defineContext7Widget();
    const observe = vi.fn();
    const disconnect = vi.fn();
    let resizeCallback: ResizeObserverCallback | undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          resizeCallback = callback;
        }

        observe = observe;
        disconnect = disconnect;
      }
    );
    const visualViewport = Object.assign(new EventTarget(), {
      height: 400,
      offsetLeft: 50,
      offsetTop: 100,
      width: 600
    });
    vi.stubGlobal('visualViewport', visualViewport);

    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'anchor');
    document.body.append(widget);

    const panel = widget.shadowRoot?.querySelector<HTMLElement>('.c7-panel');
    const launcher = widget.shadowRoot?.querySelector<HTMLElement>('[data-c7-launcher]');
    setElementSize(panel, 400, 300);
    setElementRect(launcher, { bottom: 460, height: 40, left: 450, right: 550, top: 420, width: 100 });

    widget.open();

    expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('112px');
    expect(widget.style.getPropertyValue('--c7-anchor-max-height')).toBe('296px');
    expect(observe).toHaveBeenCalledWith(launcher);
    expect(observe).toHaveBeenCalledWith(panel);

    setElementRect(launcher, { bottom: 160, height: 40, left: 450, right: 550, top: 120, width: 100 });
    visualViewport.dispatchEvent(new Event('resize'));
    await vi.waitFor(() => expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('172px'));

    setElementRect(launcher, { bottom: 460, height: 40, left: 450, right: 550, top: 420, width: 100 });
    resizeCallback?.([], {} as ResizeObserver);
    await vi.waitFor(() => expect(widget.style.getPropertyValue('--c7-anchor-top')).toBe('112px'));

    widget.close();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('traps tab navigation within a centered dialog', () => {
    defineContext7Widget();

    const widget = document.createElement('context7-widget') as Context7WidgetElement;
    widget.setAttribute('library', '/vercel/next.js');
    widget.setAttribute('position', 'center');
    document.body.append(widget);
    widget.open();

    const input = widget.shadowRoot?.querySelector<HTMLTextAreaElement>('[data-c7-input]');
    const send = widget.shadowRoot?.querySelector<HTMLButtonElement>('[data-c7-send]');
    if (!input || !send) throw new Error('Expected the widget composer to exist.');
    for (const element of [input, send]) {
      Object.defineProperty(element, 'offsetParent', {
        configurable: true,
        value: element.parentElement
      });
    }
    send.focus();

    const tab = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Tab' });
    widget.shadowRoot?.dispatchEvent(tab);

    expect(tab.defaultPrevented).toBe(true);
    expect(widget.shadowRoot?.activeElement).toBe(input);
  });

  it('supports an additional valid custom-element tag without reusing the registered constructor', () => {
    defineContext7Widget();
    defineContext7Widget('context7-docs-widget');

    const widget = document.createElement('context7-docs-widget');
    document.body.append(widget);

    expect(widget).toBeInstanceOf(Context7WidgetElement);
    expect(customElements.get('context7-docs-widget')).not.toBe(Context7WidgetElement);
  });
});
