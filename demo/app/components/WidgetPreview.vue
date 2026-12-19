<script setup lang="ts">
import { renderMarkdown, type Context7WidgetLifecycleEventDetail } from '@desource/context7-widget/kit';
import type { Context7WidgetProps } from '@desource/context7-widget-vue';
import { LIVE_EXAMPLE_DEFAULTS, type LiveExampleOptions } from '~/utils/live-example';

const {
  options,
  mode = 'inline',
  open
} = defineProps<{
  options?: LiveExampleOptions;
  mode?: 'inline' | 'phone' | 'live';
  open?: boolean;
}>();
const emit = defineEmits<{ 'update:open': [value: boolean] }>();
const messages = shallowRef<HTMLElement | null>(null);
const started = ref(false);
const library = computed(() => options?.library || LIVE_EXAMPLE_DEFAULTS.library);
const showExample = computed(() => mode !== 'live' && !options?.initialMessage && !options?.suggestions.length);
const sample = computed(() => !started.value && showExample.value);
const example = renderMarkdown(`Yes. Give your button an ID, then pass its selector to the widget.

\`\`\`vue filename="app.vue"
<button id="help">Ask AI</button>
<Context7Widget
  library="/owner/repo"
  custom-trigger="#help" />
\`\`\``);

const settings = computed<Context7WidgetProps>(() => {
  if (!options) {
    return {
      widgetId: 'inline-preview',
      library: library.value,
      position: 'inline',
      panelWidth: '100%',
      panelHeight: 'var(--hero-chat-height)',
      title: 'Ask the docs',
      launcherLabel: 'Reopen docs chat',
      theme: 'dark',
      preset: 'glass',
      color: '#7cffb2',
      expandable: true,
      headerIcon: '/logo/android-chrome-192x192.png',
      placeholder: 'Ask about the widget…'
    };
  }
  const { triggerMode, ...config } = options;
  const customTrigger = triggerMode === 'external' ? '#live-example-trigger' : triggerMode !== 'none';
  if (mode === 'inline') {
    return {
      ...config,
      widgetId: 'inline-preview',
      position: 'inline',
      open,
      customTrigger,
      backdrop: false,
      panelWidth: '100%',
      panelHeight: `min(100cqh, ${options.panelHeight || '475px'})`
    };
  }
  return {
    ...config,
    customTrigger,
    open: mode === 'phone' ? open : undefined
  };
});

async function ready({ widget }: Context7WidgetLifecycleEventDetail) {
  // Insert the sample after the widget scrolls its real messages to the latest answer.
  await nextTick();
  requestAnimationFrame(() => {
    if (widget.isConnected) messages.value = widget.querySelector('[part="messages"]');
  });
}
watch([library, () => options?.initialMessage], () => {
  started.value = false;
});
</script>

<template>
  <Context7Widget
    v-bind="settings"
    :initial-message="showExample ? '' : options?.initialMessage || undefined"
    @update:open="emit('update:open', $event)"
    @ready="ready"
    @question="started = true"
  >
    <template v-if="options?.triggerMode === 'slot'" #trigger="{ label }">
      <span class="constructor-trigger-dot" />
      <span>{{ label }}</span>
      <SiteIcon name="cursor" :size="16" aria-hidden="true" />
    </template>
  </Context7Widget>
  <!-- Display the example in the real panel without adding it to the conversation or request. -->
  <Teleport v-if="messages && sample" :to="messages">
    <div class="c7-message c7-message--user" part="message user-message">Can I use my own button in Nuxt?</div>
    <div class="c7-message c7-message--assistant" part="message assistant-message" v-html="example" />
  </Teleport>
  <span v-if="options && mode === 'inline' && open" class="legend">{{
    sample ? 'Sample conversation' : 'Live preview'
  }}</span>
</template>

<style scoped>
.constructor-trigger-dot {
  flex: none;
  background: currentColor;
  border-radius: 50%;
  width: 8px;
  height: 8px;
}
</style>
