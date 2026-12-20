// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { Context7Widget, type Context7WidgetExpose, type Context7WidgetProps } from '@src/index';
import { context7WidgetDefaultsKey, getVueContext7Widget } from '@src/runtime';
import { createLazyContext7Widget } from '@src/lazy';
import { createSseStream } from '../../../../common/tests/unit/stream';

const apps: App[] = [];
const flush = async () => {
  for (let i = 0; i < 6; i++) await nextTick();
};

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount();
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

function mount(
  options: Partial<Context7WidgetProps> = {},
  loader = vi.fn(async () => Context7Widget),
  extra: {
    component?: typeof Context7Widget;
    defaults?: Partial<Context7WidgetProps>;
    onError?: (error: unknown) => void;
    onErrorOnce?: (error: unknown) => void;
    onReady?: () => void;
    onOpenChange?: (open: boolean) => void;
  } = {}
) {
  const target = document.createElement('button');
  target.id = 'docs';
  target.setAttribute('aria-label', 'Documentation');
  const host = document.createElement('div');
  document.body.append(target, host);
  const props = ref<Context7WidgetProps>({
    library: '/owner/repo',
    customTrigger: '#docs',
    widgetId: 'lazy-test',
    ...options
  });
  const component = extra.component ?? createLazyContext7Widget(loader);
  const exposed = ref<Context7WidgetExpose>();
  const app = createApp({
    render: () =>
      h(component, {
        ...props.value,
        ref: exposed,
        class: 'host-theme',
        onError: extra.onError,
        onErrorOnce: extra.onErrorOnce,
        'onUpdate:open': extra.onOpenChange,
        onReady: extra.onReady
      })
  });
  if (extra.defaults) app.provide(context7WidgetDefaultsKey, extra.defaults);
  apps.push(app);
  app.mount(host);
  return { target, host, loader, props, exposed, app };
}

describe('deferred widget', () => {
  it('loads inline by default and forwards presentation props without a trigger interaction', async () => {
    const { host, loader, props } = mount(
      { position: 'inline', headerIcon: false, initialMessage: '', expandable: true },
      undefined,
      { defaults: { headerIcon: '/logo.svg', suggestions: ['Where do I start?'] } }
    );
    await flush();
    expect(loader).toHaveBeenCalledOnce();
    expect(host.querySelector('dialog')?.open).toBe(true);
    expect(host.querySelector('.c7-message')).toBeNull();
    expect(host.querySelector('.c7-header-icon')).toBeNull();
    expect(host.querySelector('.c7-expand')).not.toBeNull();
    expect(host.querySelector('.c7-suggestion')?.textContent).toBe('Where do I start?');
    props.value.headerIcon = '/custom.svg';
    props.value.expandable = false;
    await flush();
    expect(host.querySelector('.c7-header-icon')?.getAttribute('src')).toBe('/custom.svg');
    expect(host.querySelector('.c7-expand')).toBeNull();
  });

  it.each(['cancel', 'reset'] as const)('does not send a queued question after %s during loading', async (action) => {
    let finish!: (component: typeof Context7Widget) => void;
    const { exposed } = mount(
      {},
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((resolve) => {
            finish = resolve;
          })
      )
    );
    const fetch = vi.fn(async () => new Response(createSseStream([])));
    vi.stubGlobal('fetch', fetch);
    const sent = exposed.value!.send('Do not send this question');
    const retried = exposed.value!.retry();
    exposed.value![action]();
    finish(Context7Widget);
    expect(await sent).toBeUndefined();
    expect(await retried).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
    expect(exposed.value!.getMessages()).toEqual([]);
    await exposed.value!.send('Send this later question');
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('reports one failure for repeated controls sharing a pending download', async () => {
    let fail!: (error: Error) => void;
    const onError = vi.fn();
    const { exposed } = mount(
      {},
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((_, reject) => {
            fail = reject;
          })
      ),
      { onError }
    );
    exposed.value!.open();
    exposed.value!.open();
    exposed.value!.open();
    fail(new Error('offline'));
    await flush();
    expect(onError).toHaveBeenCalledOnce();
  });

  it.each([false, true])('reports download failures to a once listener with regular listener: %s', async (regular) => {
    const onErrorOnce = vi.fn();
    const onError = regular ? vi.fn() : undefined;
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const { target, loader, exposed } = mount({}, vi.fn().mockRejectedValue(new Error('offline')), {
        onError,
        onErrorOnce
      });
      target.click();
      await flush();
      target.click();
      await flush();
      expect(loader).toHaveBeenCalledTimes(2);
      expect(onErrorOnce).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ error: 'offline', library: '/owner/repo', widgetId: 'lazy-test' })
      );
      if (onError) expect(onError).toHaveBeenCalledTimes(2);
      expect(logged).not.toHaveBeenCalled();

      loader.mockResolvedValueOnce(Context7Widget);
      target.click();
      await flush();
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('request failed')));
      await exposed.value!.send('How do I install it?');
      expect(onErrorOnce).toHaveBeenCalledOnce();
      if (onError) expect(onError).toHaveBeenCalledTimes(3);
    } finally {
      logged.mockRestore();
    }
  });

  it.each([undefined, true])(
    'waits for an unwrapped template ref with injected trigger: %s',
    async (defaultTrigger) => {
      const trigger = ref<Element | null>(null);
      const visible = ref(false);
      const loader = vi.fn(async () => Context7Widget);
      const component = createLazyContext7Widget(loader);
      const host = document.createElement('div');
      document.body.append(host);
      const app = createApp({
        render: () =>
          h('div', [
            h(component, { library: '/owner/repo', customTrigger: trigger.value }),
            visible.value ? h('button', { ref: trigger, type: 'button' }, 'Ask docs') : null
          ])
      });
      app.provide(context7WidgetDefaultsKey, { customTrigger: defaultTrigger });
      apps.push(app);
      app.mount(host);
      await flush();
      expect(loader).not.toHaveBeenCalled();

      visible.value = true;
      await flush();
      const button = host.querySelector('button')!;
      expect(button.getAttribute('aria-expanded')).toBe('false');
      expect(loader).not.toHaveBeenCalled();
      button.click();
      await flush();
      expect(loader).toHaveBeenCalledOnce();
      expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    }
  );

  it.each([
    ['ref', null],
    ['ref', undefined],
    ['getter', null],
    ['getter', undefined]
  ] as const)('waits for a %s resolving to %s before binding its element', async (kind, initial) => {
    const trigger = ref<Element | null | undefined>(initial);
    const loader = vi.fn(async () => Context7Widget);
    const component = createLazyContext7Widget(loader);
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp({
      render: () =>
        h(component, {
          library: '/owner/repo',
          customTrigger: kind === 'ref' ? trigger : () => trigger.value
        })
    });
    apps.push(app);
    app.mount(host);
    await flush();
    expect(loader).not.toHaveBeenCalled();

    const button = document.createElement('button');
    document.body.append(button);
    trigger.value = button;
    await flush();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(loader).not.toHaveBeenCalled();
    button.click();
    await flush();
    expect(loader).toHaveBeenCalledOnce();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('inherits the default external trigger when the prop is omitted', async () => {
    const { target, loader } = mount({ customTrigger: undefined }, undefined, { defaults: { customTrigger: '#docs' } });
    await flush();
    expect(loader).not.toHaveBeenCalled();
    expect(target.getAttribute('aria-expanded')).toBe('false');
    target.click();
    await flush();
    expect(loader).toHaveBeenCalledOnce();
  });

  it('does not replay an imperative open after the controlled prop closes during loading', async () => {
    let finish!: (component: typeof Context7Widget) => void;
    const onOpenChange = vi.fn();
    const { exposed, props, host } = mount(
      { open: false },
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((resolve) => {
            finish = resolve;
          })
      ),
      { onOpenChange }
    );
    exposed.value!.open();
    props.value.open = true;
    await flush();
    props.value.open = false;
    await flush();
    finish(Context7Widget);
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it.each(['close', 'toggle'] as const)(
    'honors %s while defaultOpen is loading without briefly opening',
    async (action) => {
      let finish!: (component: typeof Context7Widget) => void;
      const onOpenChange = vi.fn();
      const { exposed, host } = mount(
        { defaultOpen: true },
        vi.fn(
          () =>
            new Promise<typeof Context7Widget>((resolve) => {
              finish = resolve;
            })
        ),
        { onOpenChange }
      );
      exposed.value![action]();
      finish(Context7Widget);
      await flush();
      expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
      expect(onOpenChange).not.toHaveBeenCalled();
    }
  );

  it('inherits injected IDs and library values for empty-string overrides', async () => {
    const onError = vi.fn();
    const { target } = mount({ widgetId: '', library: '' }, vi.fn().mockRejectedValue(new Error('offline')), {
      defaults: { widgetId: 'injected', library: '  /owner/default  ' },
      onError
    });
    expect(getVueContext7Widget('injected')).toBeDefined();
    target.click();
    await flush();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ widgetId: 'injected', library: '/owner/default' }));
  });

  it('normalizes whitespace-only IDs without inheriting injected defaults', () => {
    mount({ widgetId: '   ' }, undefined, { defaults: { widgetId: 'injected' } });
    expect(getVueContext7Widget('default')).toBeDefined();
    expect(getVueContext7Widget('injected')).toBeUndefined();
  });

  it('preserves later defaultOpen changes after an imperative first open', async () => {
    const { exposed, target, props, host } = mount({ defaultOpen: false });
    exposed.value!.open();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    target.click();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
    props.value.defaultOpen = true;
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it.each(['docs', '  docs  '])('normalizes external trigger IDs before binding: %s', async (customTrigger) => {
    const { target, host, loader } = mount({ customTrigger });
    expect(loader).not.toHaveBeenCalled();
    expect(target.getAttribute('aria-haspopup')).toBe('dialog');
    target.click();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('loads the built-in launcher for a whitespace-only trigger', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { host, loader } = mount({ customTrigger: '   ' });
    await flush();
    expect(loader).toHaveBeenCalledOnce();
    expect(host.querySelector('.c7-launcher')).not.toBeNull();
    expect(warning).not.toHaveBeenCalled();
    warning.mockRestore();
  });

  it('preserves Vue Boolean attribute casting for an empty trigger attribute', async () => {
    const { host, loader } = mount({ customTrigger: '' });
    await flush();
    expect(loader).toHaveBeenCalledOnce();
    expect(host.querySelector('.context7-widget-trigger')).not.toBeNull();
    expect(host.querySelector('.c7-launcher')).toBeNull();
  });

  it('binds an existing trigger when MutationObserver is unavailable', async () => {
    vi.stubGlobal('MutationObserver', undefined);
    const { target, host } = mount();
    target.click();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('treats a second trigger click during loading as a toggle', async () => {
    let finish!: (component: typeof Context7Widget) => void;
    const { target, host } = mount(
      {},
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((resolve) => {
            finish = resolve;
          })
      )
    );
    target.click();
    target.click();
    finish(Context7Widget);
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
    target.click();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('keeps normalized registry identity through loading', async () => {
    const { target, host } = mount({ widgetId: '  docs-widget  ' });
    expect(getVueContext7Widget('docs-widget')).toBeDefined();
    expect(getVueContext7Widget('  docs-widget  ')).toBeUndefined();
    target.click();
    await flush();
    expect(getVueContext7Widget('docs-widget')?.element).toBe(host.querySelector('.context7-widget'));
    expect(getVueContext7Widget('  docs-widget  ')).toBeUndefined();
  });

  it('keeps the renderer unloaded until the first click and preserves trigger ownership after loading', async () => {
    const { target, host, loader, app } = mount();
    await flush();
    expect(loader).not.toHaveBeenCalled();
    expect(host.querySelector('dialog')).toBeNull();
    expect(target.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(target.getAttribute('aria-controls')!)).not.toBeNull();
    target.click();
    await flush();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    expect(host.querySelector('.context7-widget')?.classList.contains('host-theme')).toBe(true);
    expect(target.getAttribute('aria-expanded')).toBe('true');
    target.click();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
    expect(loader).toHaveBeenCalledTimes(1);
    app.unmount();
    apps.splice(apps.indexOf(app), 1);
    expect(target.getAttribute('aria-controls')).toBeNull();
    expect(target.getAttribute('aria-label')).toBe('Documentation');
  });

  it('binds replacement targets before the panel has loaded', async () => {
    const { target, loader, host } = mount();
    const replacement = target.cloneNode(true) as HTMLButtonElement;
    target.replaceWith(replacement);
    await flush();
    replacement.click();
    await flush();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('loads for imperative controls and keeps existing state subscribers connected', async () => {
    const { exposed, loader, host } = mount();
    expect(getVueContext7Widget('lazy-test')).toBeDefined();
    const listener = vi.fn();
    const remove = exposed.value!.subscribe(listener);
    getVueContext7Widget('lazy-test')!.open();
    await flush();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    expect(listener).toHaveBeenLastCalledWith(expect.objectContaining({ open: true }));
    exposed.value!.close();
    await flush();
    expect(listener).toHaveBeenLastCalledWith(expect.objectContaining({ open: false }));
    remove();
  });

  it('loads controlled and built-in widgets without waiting for an external click', async () => {
    const controlled = mount({ open: true });
    await flush();
    expect(controlled.host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    controlled.props.value.open = false;
    await flush();
    expect(controlled.host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
    const builtin = mount({ customTrigger: undefined });
    await flush();
    expect(builtin.loader).toHaveBeenCalledTimes(1);
    expect(builtin.host.querySelector('.c7-launcher')).not.toBeNull();
  });

  it('allows retry after a failed download and does not mount after disposal', async () => {
    const loader = vi.fn(async () => Context7Widget).mockRejectedValueOnce(new Error('offline'));
    const { target, host } = mount({}, loader);
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    target.click();
    await flush();
    expect(error).toHaveBeenCalled();
    expect(host.querySelector('dialog')).toBeNull();
    target.click();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    error.mockRestore();

    let resolve!: (component: typeof Context7Widget) => void;
    const deferred = mount(
      {},
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((done) => {
            resolve = done;
          })
      )
    );
    deferred.exposed.value!.open();
    deferred.app.unmount();
    apps.splice(apps.indexOf(deferred.app), 1);
    resolve(Context7Widget);
    await flush();
    expect(deferred.host.querySelector('dialog')).toBeNull();
  });

  it('honors a close or second toggle while the first download is pending', async () => {
    let finish!: (component: typeof Context7Widget) => void;
    const { exposed, loader, host } = mount(
      {},
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((resolve) => {
            finish = resolve;
          })
      )
    );
    const controller = exposed.value!;
    controller.cancel();
    controller.reset();
    expect(loader).not.toHaveBeenCalled();
    controller.toggle();
    controller.toggle();
    controller.open();
    controller.close();
    expect(loader).toHaveBeenCalledTimes(1);
    finish(Context7Widget);
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(false);
    controller.toggle();
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('loads for a programmatic question and preserves conversation controls', async () => {
    const fetch = vi.fn(
      async () => new Response(createSseStream(['data: {"type":"text-delta","delta":"Use the module."}\n']))
    );
    vi.stubGlobal('fetch', fetch);
    const { exposed, loader } = mount();
    const controller = exposed.value!;
    expect(controller.getMessages()).toEqual([]);
    expect(controller.isBusy()).toBe(false);
    expect(await controller.send('How do I install it?')).toEqual(expect.objectContaining({ status: 'complete' }));
    expect(loader).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(controller.getMessages().some((message) => message.content === 'Use the module.')).toBe(true);
    controller.open();
    await flush();
    expect(controller.isOpen()).toBe(true);
    expect(controller.element?.classList.contains('context7-widget')).toBe(true);
    controller.cancel();
    controller.reset();
    expect(controller.getMessages()).toEqual([]);
    expect(await controller.retry()).toEqual(expect.objectContaining({ status: 'empty' }));
  });

  it('updates selector and registry ownership before loading', async () => {
    const { props, target, loader, exposed } = mount();
    const other = document.createElement('button');
    other.id = 'other-docs';
    document.body.append(other);
    props.value = { ...props.value, customTrigger: '#other-docs', widgetId: 'other-widget' };
    await flush();
    expect(target.getAttribute('aria-controls')).toBeNull();
    expect(getVueContext7Widget('lazy-test')).toBeUndefined();
    expect(getVueContext7Widget('other-widget')?.element).toBe(exposed.value!.element);
    target.click();
    expect(loader).not.toHaveBeenCalled();
    other.click();
    await flush();
    expect(other.getAttribute('aria-expanded')).toBe('true');
    props.value.customTrigger = '#docs';
    await flush();
    expect(other.getAttribute('aria-controls')).toBeNull();
    expect(target.getAttribute('aria-expanded')).toBe('true');
  });

  it('waits for a missing target and supports a direct element target', async () => {
    const { props, target, loader } = mount({ customTrigger: '#later' });
    await flush();
    expect(loader).not.toHaveBeenCalled();
    const later = document.createElement('button');
    later.id = 'later';
    document.body.append(later);
    await flush();
    expect(later.getAttribute('aria-haspopup')).toBe('dialog');
    props.value.customTrigger = target;
    await flush();
    expect(later.getAttribute('aria-haspopup')).toBeNull();
    target.click();
    await flush();
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('falls back to the renderer for invalid selectors', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { loader } = mount({ customTrigger: '[' });
    await flush();
    expect(loader).toHaveBeenCalledTimes(1);
    warning.mockRestore();
  });

  it('loads when a closed controlled widget is opened and uses injected defaults', async () => {
    const { props, loader, host } = mount({ open: false, widgetId: undefined, library: undefined }, undefined, {
      defaults: { widgetId: 'injected', library: '/default/library' }
    });
    expect(getVueContext7Widget('injected')).toBeDefined();
    expect(loader).not.toHaveBeenCalled();
    props.value.open = true;
    await flush();
    expect(host.querySelector('dialog')?.hasAttribute('open')).toBe(true);
  });

  it('reports download failures to the error listener and ignores late failures after unmount', async () => {
    const onError = vi.fn();
    const failed = mount({ widgetId: undefined, library: undefined }, vi.fn().mockRejectedValue('offline'), {
      onError
    });
    failed.target.click();
    await flush();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'offline', library: '', question: '', widgetId: 'default' })
    );

    let reject!: (error: Error) => void;
    const pending = mount(
      {},
      vi.fn(
        () =>
          new Promise<typeof Context7Widget>((_, fail) => {
            reject = fail;
          })
      ),
      { onError }
    );
    const controller = pending.exposed.value!;
    controller.open();
    pending.app.unmount();
    apps.splice(apps.indexOf(pending.app), 1);
    reject(new Error('offline'));
    await flush();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(await controller.send('after unmount')).toBeUndefined();
  });

  it('does not attach subscribers when the host unmounts from its ready listener', async () => {
    const onReady = vi.fn(() => {
      mounted.app.unmount();
      apps.splice(apps.indexOf(mounted.app), 1);
    });
    const mounted = mount({}, undefined, { onReady });
    const listener = vi.fn();
    mounted.exposed.value!.subscribe(listener);
    mounted.target.click();
    await flush();
    expect(onReady).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(mounted.host.querySelector('dialog')).toBeNull();
  });
});
