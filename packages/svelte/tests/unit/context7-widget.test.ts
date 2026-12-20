import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Context7Widget from '@src/Context7Widget.svelte';
import { createContext7Widget } from '@src/controller.svelte';
import WidgetHarness from '../fixtures/WidgetHarness.svelte';

describe('@desource/context7-widget-svelte', () => {
  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('mounts native Svelte UI and forwards options and lifecycle callbacks', () => {
    const onReady = vi.fn();
    const result = render(Context7Widget, {
      library: '/desource-labs/context7-widget',
      closeOnOutsideClick: false,
      onReady,
      position: 'center',
      preset: 'terminal',
      rootProps: {
        class: 'host-widget',
        'data-host': 'svelte',
        style: '--host-token: ready'
      },
      theme: 'dark',
      title: 'Docs assistant'
    });
    flushSync();

    const widget = result.container.querySelector<HTMLElement>('.context7-widget');
    expect(widget?.tagName).toBe('DIV');
    expect(widget?.getAttribute('library')).toBe('/desource-labs/context7-widget');
    expect(widget?.getAttribute('close-on-outside-click')).toBe('false');
    expect(widget?.getAttribute('position')).toBe('center');
    expect(widget?.getAttribute('preset')).toBe('terminal');
    expect(widget?.getAttribute('theme')).toBe('dark');
    expect(widget?.classList.contains('host-widget')).toBe(true);
    expect(widget?.dataset.host).toBe('svelte');
    expect(widget?.style.getPropertyValue('--host-token')).toBe('ready');
    expect(widget?.querySelector('[part~="title"]')?.textContent).toBe('Docs assistant');
    expect(onReady).toHaveBeenCalledWith(expect.objectContaining({ widget, widgetId: 'default' }));
    expect(result.component.element()).toBe(widget);
  });

  it('clears copy feedback in a greeting that contains code on reset', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const view = render(Context7Widget, { initialMessage: '```sh\nnpm i demo\n```', library: '/owner/repo' });
    flushSync();
    const button = view.container.querySelector<HTMLButtonElement>('[data-c7-copy-code]')!;
    await fireEvent.click(button);
    expect(button.hasAttribute('data-c7-copied')).toBe(true);
    view.component.reset();
    flushSync();
    expect(button.hasAttribute('data-c7-copied')).toBe(false);
    expect(button.getAttribute('aria-label')).toBe('Copy code');
    await fireEvent.click(button);
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it('updates the header and accent without losing the inline draft or taking focus on mount', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    const onQuestion = vi.fn();
    const suggestion = 'How do I install the widget?';
    const view = render(Context7Widget, {
      color: '#7cffb2',
      initialMessage: '',
      library: '/owner/repo',
      onQuestion,
      position: 'inline',
      suggestions: [suggestion]
    });
    flushSync();
    const widget = view.container.querySelector<HTMLElement>('.context7-widget')!;
    expect(document.activeElement).toBe(outside);
    await fireEvent.pointerDown(outside);
    expect(view.component.isOpen()).toBe(true);
    expect(widget.style.getPropertyValue('--c7-accent')).toBe('#7cffb2');
    expect(widget.querySelector('.c7-header-icon')).toBeNull();
    expect(widget.querySelector('.c7-message')).toBeNull();
    await fireEvent.click(view.getByRole('button', { name: suggestion }));
    const input = widget.querySelector('textarea')!;
    expect(input.value).toBe(suggestion);
    expect(document.activeElement).toBe(input);
    expect(onQuestion).not.toHaveBeenCalled();
    await view.rerender({ headerIcon: '/product.svg', messageStyle: 'bubbles', color: '#000' });
    expect(input.value).toBe(suggestion);
    expect(widget.getAttribute('message-style')).toBe('bubbles');
    expect(widget.querySelector('[part="header-icon"]')?.getAttribute('src')).toBe('/product.svg');
    expect(widget.style.getPropertyValue('--c7-accent')).toBe('#000');
  });

  it('restores the panel when expansion is disabled through props', async () => {
    const view = render(Context7Widget, {
      defaultOpen: true,
      expandable: true,
      labels: { expand: 'Enlarge', restore: 'Shrink' },
      library: '/owner/repo'
    });
    flushSync();
    const panel = view.container.querySelector('dialog')!;
    const expand = view.getByRole('button', { name: 'Enlarge' });
    expect(panel.querySelector('.c7-copy-answer')).toBeNull();
    await fireEvent.click(expand);
    await fireEvent.pointerDown(document.body);
    expect(panel.hasAttribute('data-expanded')).toBe(true);
    expect(expand.getAttribute('aria-label')).toBe('Shrink');
    await view.rerender({ closeOnOutsideClick: false, expandable: false });
    await fireEvent.pointerDown(document.body);
    expect(panel.hasAttribute('data-expanded')).toBe(false);
    expect(panel.open).toBe(true);
    expect(view.container.querySelector('.c7-expand')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    await view.rerender({ closeOnOutsideClick: true });
    await fireEvent.pointerDown(document.body);
    expect(view.component.isOpen()).toBe(false);
  });

  it.each([true, undefined] as const)('restores inline focus after replacing customTrigger=%s', async (initial) => {
    const view = render(Context7Widget, { customTrigger: initial, library: '/owner/repo', position: 'inline' });
    view.component.close();
    await view.rerender({ customTrigger: initial ? undefined : true });
    await tick();
    expect(document.activeElement).toBe(
      view.container.querySelector(initial ? '.c7-launcher' : '.context7-widget-trigger')
    );
  });

  it.each(['reopen', 'unmount'])('skips deferred inline focus after %s', async (action) => {
    const view = render(Context7Widget, { library: '/owner/repo', position: 'inline' });
    const focus = vi.spyOn(view.container.querySelector<HTMLButtonElement>('.c7-launcher')!, 'focus');
    view.component.close();
    if (action === 'reopen') view.component.open();
    else view.unmount();
    await tick();
    expect(focus).not.toHaveBeenCalled();
  });

  it('leaves focus alone when unmounted after moving an open panel inline', async () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const view = render(Context7Widget, { defaultOpen: true, library: '/owner/repo' });
    await view.rerender({ position: 'inline' });
    const focus = vi.spyOn(opener, 'focus');
    view.component.close();
    view.unmount();
    await tick();
    expect(focus).not.toHaveBeenCalled();
  });

  it('supports managed and external triggers with synchronized accessibility', async () => {
    const external = document.createElement('button');
    external.id = 'external-docs';
    document.body.append(external);
    const managed = render(Context7Widget, {
      customTrigger: true,
      launcherLabel: 'Ask docs',
      library: '/owner/repo',
      position: 'anchor'
    });
    flushSync();

    const trigger = managed.getByRole('button', { name: 'Ask docs' });
    const widget = managed.container.querySelector<HTMLElement>('.context7-widget')!;
    expect(trigger.classList.contains('context7-widget-trigger')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await fireEvent.click(trigger);
    expect(widget.hasAttribute('open')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    managed.unmount();
    const externalResult = render(Context7Widget, { customTrigger: 'external-docs', library: '/owner/repo' });
    flushSync();
    const externalWidget = externalResult.container.querySelector<HTMLElement>('.context7-widget')!;
    await fireEvent.click(external);
    expect(externalWidget.hasAttribute('open')).toBe(true);
    externalResult.unmount();
    expect(external.hasAttribute('aria-expanded')).toBe(false);

    const fallback = render(Context7Widget, { customTrigger: true, library: '/owner/repo' });
    expect(fallback.getByRole('button', { name: 'Ask AI' }).textContent).toBe('Ask AI');
  });

  it('exposes controls, bindable open state, state subscriptions, and safe callbacks', async () => {
    const reported: unknown[] = [];
    vi.stubGlobal('reportError', (error: unknown) => reported.push(error));
    const onOpen = vi.fn(() => {
      throw new Error('consumer failure');
    });
    const result = render(Context7Widget, { library: '/owner/repo', onOpen });
    flushSync();
    const listener = vi.fn();
    const unsubscribe = result.component.subscribe(listener);

    result.component.open();
    expect(result.component.isOpen()).toBe(true);
    expect(onOpen).toHaveBeenCalledOnce();
    expect(reported).toHaveLength(1);
    expect(listener).toHaveBeenLastCalledWith(expect.objectContaining({ open: true }));
    result.component.toggle();
    expect(result.component.isOpen()).toBe(false);
    result.component.open();
    result.component.close();
    result.component.reset();
    result.component.cancel();
    expect(result.component.isBusy()).toBe(false);
    expect(result.component.getMessages()).toEqual([]);
    await expect(result.component.send('')).resolves.toMatchObject({ status: 'empty' });
    await expect(result.component.retry()).resolves.toMatchObject({ status: 'empty' });
    unsubscribe();
  });

  it('updates mounted attributes without replacing widget identity', async () => {
    const result = render(Context7Widget, { library: '/first', theme: 'light' });
    flushSync();
    const first = result.container.querySelector<HTMLElement>('.context7-widget')!;
    await result.rerender({ library: '/second', theme: 'dark', panelWidth: '500px' });
    flushSync();
    const second = result.container.querySelector<HTMLElement>('.context7-widget')!;
    expect(second).toBe(first);
    expect(second.getAttribute('library')).toBe('/second');
    expect(second.getAttribute('theme')).toBe('dark');
    expect(second.getAttribute('panel-width')).toBe('500px');
  });

  it('renders Svelte snippets and drives controlled open state in both directions', () => {
    const result = render(WidgetHarness);
    flushSync();
    const widget = result.container.querySelector<HTMLElement>('.context7-widget')!;
    const trigger = result.getByRole('button', { name: 'Ask AI' });

    expect(widget.hasAttribute('open')).toBe(true);
    expect(result.getByTestId('custom-trigger').textContent).toBe('Ask AI');
    expect(result.getByTestId('custom-trigger').getAttribute('data-trigger-id')).toBe(trigger.id);
    expect(result.getByTestId('child-content').textContent).toBe('Child content');

    result.component.setOpen(false);
    flushSync();
    expect(widget.hasAttribute('open')).toBe(false);
    result.component.setOpen(true);
    flushSync();
    expect(widget.hasAttribute('open')).toBe(true);

    const forcedClosed = render(Context7Widget, {
      defaultOpen: true,
      library: '/owner/repo',
      open: false,
      position: 'inline'
    });
    flushSync();
    expect(forcedClosed.container.querySelector('.context7-widget')?.hasAttribute('open')).toBe(false);
  });

  it('mounts, updates, controls, and removes an owned reactive controller widget', async () => {
    const target = document.createElement('section');
    document.body.append(target);
    const state = createContext7Widget({ library: '/owner/repo', target });
    const listener = vi.fn();
    const unsubscribe = state.subscribe(listener);

    const first = state.mount({ defaultOpen: true, theme: 'light' });
    expect(first.parentElement?.parentElement).toBe(target);
    expect(state.element).toBe(first);
    expect(state.isBusyState).toBe(false);
    expect(state.isOpenState).toBe(true);
    expect(state.messages).toEqual([]);
    state.update({ color: '#123456', theme: 'dark' });
    expect(first.getAttribute('color')).toBe('#123456');
    expect(first.getAttribute('theme')).toBe('dark');
    state.close();
    state.open();
    state.toggle();
    state.reset();
    state.cancel();
    expect(state.isBusy()).toBe(false);
    expect(state.getMessages()).toEqual([]);
    await expect(state.send('')).resolves.toMatchObject({ status: 'empty' });
    await expect(state.retry()).resolves.toMatchObject({ status: 'empty' });
    expect(state.mount()).toBe(first);
    expect(listener).toHaveBeenCalled();

    unsubscribe();
    state.unmount();
    expect(state.element).toBeNull();
    expect(first.isConnected).toBe(false);
  });

  it('uses body by default, moves an owned widget, and handles an absent registry target', async () => {
    const owned = createContext7Widget({ library: '/owner/repo', widgetId: 'owned-only' });
    const widget = owned.mount();
    expect(widget.parentElement?.parentElement).toBe(document.body);
    owned.update({ color: '#abcdef' });
    expect(widget.getAttribute('color')).toBe('#abcdef');

    const nextTarget = document.createElement('aside');
    document.body.append(nextTarget);
    owned.update({ target: nextTarget });
    expect(widget.parentElement?.parentElement).toBe(nextTarget);
    owned.update({ target: nextTarget });
    owned.unmount();

    const missing = createContext7Widget({ widgetId: 'missing-widget' });
    const listener = vi.fn();
    missing.subscribe(listener);
    missing.update({ theme: 'dark' });
    missing.open();
    missing.close();
    missing.toggle();
    missing.cancel();
    missing.reset();
    expect(missing.isOpen()).toBe(false);
    expect(missing.isBusy()).toBe(false);
    expect(missing.getMessages()).toEqual([]);
    await expect(missing.send('Question')).resolves.toBeUndefined();
    await expect(missing.retry()).resolves.toBeUndefined();
    missing.unmount();
    missing.unmount();
    expect(listener).toHaveBeenCalled();
  });

  it('rejects programmatic mounting without a library and can control a registered component', async () => {
    const state = createContext7Widget();
    expect(() => state.mount()).toThrow('createContext7Widget mount requires a library option.');

    const target = document.createElement('div');
    document.body.append(target);
    const app = mount(Context7Widget, { props: { library: '/owner/repo', widgetId: 'shared' }, target });
    flushSync();
    const linked = createContext7Widget({ widgetId: 'shared' });
    linked.open();
    expect(linked.isOpen()).toBe(true);
    linked.close();
    linked.update({ widgetId: 'shared' });
    expect(linked.isOpen()).toBe(false);
    await unmount(app);
    linked.open();
    expect(linked.element).toBeNull();
  });

  it('controls the default registered widget without an explicit widget id', () => {
    const result = render(Context7Widget, { library: '/owner/repo' });
    flushSync();
    const linked = createContext7Widget();

    linked.open();
    flushSync();
    expect(linked.element).toBe(result.component.element());
    expect(result.component.isOpen()).toBe(true);
    expect(document.querySelectorAll('.context7-widget')).toHaveLength(1);

    linked.close();
    flushSync();
    expect(result.component.isOpen()).toBe(false);
    linked.unmount();
    expect(result.component.element()?.isConnected).toBe(true);
  });

  it('keeps exported controls safe after component unmount', async () => {
    const result = render(Context7Widget, { library: '/owner/repo' });
    const component = result.component;
    result.unmount();

    component.open();
    component.close();
    component.toggle();
    component.cancel();
    component.reset();
    expect(component.element()).toBeNull();
    expect(component.isOpen()).toBe(false);
    expect(component.isBusy()).toBe(false);
    expect(component.getMessages()).toEqual([]);
    await expect(component.send('Question')).resolves.toBeUndefined();
    await expect(component.retry()).resolves.toBeUndefined();
  });
});
