import {
  callContext7ListenerSafely,
  captureTriggerAccessibility,
  context7WidgetOptionKeys,
  isContext7WidgetTriggerElement,
  normalizeContext7WidgetTrigger,
  resolveContext7CustomTrigger,
  restoreTriggerAccessibility,
  type Context7TriggerA11yState,
  type Context7WidgetErrorEventDetail
} from '@desource/context7-widget/kit';
import type Context7Widget from './components/Context7Widget.vue';
import type { Context7WidgetExpose, Context7WidgetProps, Context7WidgetStateListener } from './types';
import { context7WidgetDefaultsKey } from './internal/injection';
import { registerVueContext7Widget, unregisterVueContext7Widget } from './internal/registry';
import {
  computed,
  defineComponent,
  h,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  toValue,
  useId,
  watch,
  type Component,
  type ComponentObjectPropsOptions
} from 'vue';

/** Defer the renderer supplied by the loader until an external trigger or imperative control needs it. */
export function createLazyContext7Widget(loader: () => Promise<typeof Context7Widget>): typeof Context7Widget {
  return defineComponent(
    (props: Context7WidgetProps, { attrs, slots, expose, emit }) => {
      const defaults = inject(context7WidgetDefaultsKey, {});
      const component = shallowRef<Component>();
      const instance = shallowRef<Context7WidgetExpose | null>(null);
      const placeholder = shallowRef<HTMLElement | null>(null);
      const panelId = `context7-widget-deferred-${useId().replace(/[^\w-]/g, '-')}`;
      const widgetId = computed(() => (props.widgetId || defaults.widgetId)?.trim() || 'default');
      const trigger = computed(() => {
        const { customTrigger = defaults.customTrigger } = props;
        // Unresolved template refs/getters must not become built-in launchers.
        const value = customTrigger === undefined ? undefined : (toValue(customTrigger) ?? null);
        return typeof value === 'string' ? normalizeContext7WidgetTrigger(value) || undefined : value;
      });
      const listeners = new Set<Context7WidgetStateListener>();
      const forwardError = (detail: Context7WidgetErrorEventDetail) => emit('error', detail);
      let pending: Promise<Context7WidgetExpose | null> | undefined;
      let requestedOpen: boolean | undefined;
      let requestGeneration = 0;
      let disposed = false;
      let bound: Element | null = null;
      let accessibility: Context7TriggerA11yState | null = null;
      let observer: MutationObserver | null = null;
      let unsubscribe: (() => void) | undefined;

      const notify = () => {
        const state = { busy: controller.isBusy(), messages: controller.getMessages(), open: controller.isOpen() };
        for (const listener of listeners) callContext7ListenerSafely(listener, state);
      };

      function unbind() {
        observer?.disconnect();
        observer = null;
        bound?.removeEventListener('click', activate);
        if (accessibility) restoreTriggerAccessibility(accessibility);
        accessibility = null;
        bound = null;
      }

      async function load(): Promise<Context7WidgetExpose | null> {
        if (disposed) return null;
        if (instance.value) return instance.value;
        if (pending) return pending;
        pending = (async () => {
          const loaded = await loader();
          if (disposed) return null;
          // Restore original attributes before the renderer captures and owns them.
          unbind();
          component.value = loaded;
          await nextTick();
          if (disposed) return null;
          unsubscribe = instance.value?.subscribe(notify);
          if (requestedOpen !== undefined) instance.value?.[requestedOpen ? 'open' : 'close']();
          return instance.value;
        })();
        try {
          return await pending;
        } catch (error) {
          if (!disposed) {
            requestedOpen = false;
            if (attrs.onError || attrs.onErrorOnce) {
              forwardError({
                error: error instanceof Error ? error.message : String(error),
                library: (props.library || defaults.library)?.trim() || '',
                question: '',
                widget: placeholder.value!,
                widgetId: widgetId.value
              });
            } else console.error('[Context7 Widget] Load failed.', error);
          }
          throw error;
        } finally {
          pending = undefined;
        }
      }

      function loadFromInteraction() {
        void load().catch(() => {});
      }

      async function send(message?: string) {
        const generation = requestGeneration;
        const widget = await load();
        if (generation !== requestGeneration) return undefined;
        return message === undefined ? widget?.retry() : widget?.send(message);
      }

      function activate(event: Event) {
        event.preventDefault();
        controller.toggle();
      }

      function bind() {
        if (component.value || disposed) return;
        unbind();
        const target = trigger.value;
        if (target === null) return;
        if (typeof target !== 'string' && !isContext7WidgetTriggerElement(target)) {
          // Built-in and slotted launchers need the renderer immediately.
          loadFromInteraction();
          return;
        }
        const result = resolveContext7CustomTrigger(target, false);
        if (result.invalidSelector) {
          loadFromInteraction();
          return;
        }
        if (result.element?.isConnected) {
          bound = result.element;
          accessibility = captureTriggerAccessibility(bound);
          bound.setAttribute('aria-controls', panelId);
          bound.setAttribute('aria-haspopup', 'dialog');
          bound.setAttribute('aria-expanded', 'false');
          bound.addEventListener('click', activate);
        }
        if (typeof MutationObserver === 'function') {
          observer = new MutationObserver(() => {
            if (!bound?.isConnected) bind();
          });
          observer.observe(document.documentElement, { childList: true, subtree: true });
        }
      }

      const controller: Context7WidgetExpose = {
        get element() {
          return instance.value?.element ?? placeholder.value;
        },
        cancel() {
          requestGeneration++;
          instance.value?.cancel();
        },
        close() {
          requestedOpen = false;
          instance.value?.close();
        },
        getMessages: () => instance.value?.getMessages() ?? [],
        isBusy: () => instance.value?.isBusy() ?? false,
        isOpen: () => instance.value?.isOpen() ?? false,
        open() {
          if (instance.value) instance.value.open();
          else {
            requestedOpen = true;
            loadFromInteraction();
          }
        },
        reset() {
          requestGeneration++;
          instance.value?.reset();
        },
        retry: () => send(),
        send,
        subscribe(listener) {
          listeners.add(listener);
          callContext7ListenerSafely(listener, {
            busy: controller.isBusy(),
            messages: controller.getMessages(),
            open: controller.isOpen()
          });
          return () => listeners.delete(listener);
        },
        toggle() {
          if (instance.value) instance.value.toggle();
          else {
            requestedOpen = !(requestedOpen ?? props.open ?? props.defaultOpen ?? defaults.defaultOpen);
            if (requestedOpen) loadFromInteraction();
          }
        }
      };
      expose(controller);

      watch(trigger, bind, { flush: 'post' });
      watch(widgetId, (id, previous) => {
        unregisterVueContext7Widget(previous, controller);
        registerVueContext7Widget(id, controller);
      });
      watch(
        () => props.open ?? props.defaultOpen ?? defaults.defaultOpen,
        (open) => {
          requestedOpen = undefined;
          if (open) loadFromInteraction();
        }
      );
      onMounted(() => {
        registerVueContext7Widget(widgetId.value, controller);
        bind();
        if (props.open ?? props.defaultOpen ?? defaults.defaultOpen) loadFromInteraction();
      });
      onBeforeUnmount(() => {
        disposed = true;
        unbind();
        unsubscribe?.();
        listeners.clear();
        unregisterVueContext7Widget(widgetId.value, controller);
      });

      return () =>
        component.value
          ? h(
              component.value,
              {
                ...attrs,
                ...props,
                defaultOpen: requestedOpen === false ? false : props.defaultOpen,
                // Keep once-listener ownership across download and renderer errors.
                onError: forwardError,
                onErrorOnce: undefined,
                ref: instance
              },
              slots
            )
          : h('div', {
              ref: placeholder,
              id: panelId,
              hidden: true,
              'data-c7-deferred': '',
              'widget-id': widgetId.value
            });
    },
    {
      name: 'LazyContext7Widget',
      inheritAttrs: false,
      props: {
        ...Object.fromEntries(
          [...context7WidgetOptionKeys, 'open'].map((key) => [
            key,
            ['backdrop', 'closeOnOutsideClick', 'defaultOpen', 'open'].includes(key)
              ? { type: Boolean, default: undefined }
              : null
          ])
        ),
        customTrigger: { type: [Boolean, String, Object, Function], default: undefined }
      } as ComponentObjectPropsOptions<Context7WidgetProps>
    }
  ) as unknown as typeof Context7Widget;
}
