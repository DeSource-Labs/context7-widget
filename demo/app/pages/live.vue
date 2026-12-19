<template>
  <main
    class="constructor-device live-example-page"
    :data-preset="options.preset"
    :data-theme="options.theme"
    :style="deviceStyle"
  >
    <div class="live-example-stage">
      <div class="constructor-doc">
        <p class="eyebrow">Live widget preview</p>
        <h1>{{ options.title || 'Ask the docs' }}</h1>
        <p>{{ options.placeholder || 'Open the widget to try these settings.' }}</p>
      </div>

      <button
        v-if="options.triggerMode === 'external'"
        id="live-example-trigger"
        class="constructor-external-trigger"
        type="button"
      >
        <SiteIcon name="ask" :size="18" aria-hidden="true" />
        {{ options.launcherLabel || 'Ask docs' }}
      </button>

      <div class="constructor-highlight-grid">
        <span v-for="item in highlights" :key="item.label">
          <small>{{ item.label }}</small>
          {{ item.value }}
        </span>
      </div>

      <div class="constructor-widget">
        <Context7Widget
          :key="widgetKey"
          :backdrop="options.backdrop"
          :close-on-outside-click="options.closeOnOutsideClick"
          :color="options.color || undefined"
          :custom-trigger="customTrigger"
          :default-open="options.defaultOpen"
          :expandable="options.expandable"
          :header-icon="options.headerIcon || false"
          :message-style="options.messageStyle"
          :suggestions="options.suggestions"
          :initial-message="options.initialMessage || undefined"
          :launcher-label="options.launcherLabel"
          :launcher-variant="options.launcherVariant"
          :library="options.library"
          :panel-height="options.panelHeight"
          :panel-width="options.panelWidth"
          :placeholder="options.placeholder"
          :position="options.position"
          :preset="options.preset"
          :theme="options.theme"
          :title="options.title"
          :widget-id="options.widgetId"
        >
          <template v-if="usesTriggerSlot" #trigger="{ label }">
            <span class="constructor-trigger-dot" />
            <span>{{ label }}</span>
            <SiteIcon name="cursor" :size="16" aria-hidden="true" />
          </template>
        </Context7Widget>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import type { Context7WidgetCustomTrigger } from '@desource/context7-widget-vue';
import { parseLiveExampleQuery } from '~/utils/live-example';

const route = useRoute();
const options = computed(() => parseLiveExampleQuery(route.query));
const widgetKey = computed(() => route.fullPath);
const usesTriggerSlot = computed(() => options.value.triggerMode === 'slot');
const customTrigger = computed<Context7WidgetCustomTrigger | undefined>(() => {
  if (options.value.triggerMode === 'none') return undefined;
  if (options.value.triggerMode === 'external') return 'live-example-trigger';
  return true;
});
const deviceStyle = computed(() => ({
  '--constructor-accent': options.value.color || undefined
}));
const highlights = computed(() => [
  { label: 'theme', value: options.value.theme },
  {
    label: 'trigger',
    value:
      options.value.triggerMode === 'none'
        ? 'Built-in'
        : `${options.value.triggerMode.charAt(0).toUpperCase()}${options.value.triggerMode.slice(1)} trigger`
  },
  { label: 'accent', value: options.value.color || 'preset' },
  { label: 'size', value: `${options.value.panelWidth || 'auto'} × ${options.value.panelHeight || 'auto'}` }
]);

useHead(() => ({
  title: `${options.value.title || 'Ask the docs'} · Live example`,
  meta: [{ name: 'robots', content: 'noindex, nofollow' }]
}));
</script>

<style scoped>
.live-example-page {
  min-height: 100dvh;
  background:
    radial-gradient(
      ellipse at center,
      color-mix(in srgb, var(--constructor-accent, var(--mint)) 12%, transparent),
      transparent 70%
    ),
    radial-gradient(circle, #ffffff18 1px, transparent 1px) center/18px 18px,
    var(--bg);
  padding: clamp(1.5rem, 5vw, 6rem);
}
.live-example-stage {
  display: grid;
  gap: 1.5rem;
  max-width: 500px;
  overflow-wrap: anywhere;
}
.constructor-doc {
  display: grid;
  gap: 0.7rem;
}
.eyebrow {
  font: 12px var(--mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--mint);
}
h1 {
  font-size: clamp(2rem, 5vw, 3.5rem);
}
.constructor-doc p:last-child {
  color: var(--mute);
}
.constructor-external-trigger {
  background: var(--mint);
  color: var(--bg);
  border-radius: 9px;
  min-height: 44px;
  font-weight: 600;
  padding: 0 18px;
  justify-self: start;
}
.constructor-highlight-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 1.5rem;
  gap: 1.5rem;
  background: var(--panel);
}
.constructor-highlight-grid span {
  display: grid;
  gap: 0.4rem;
}
small {
  font: 11px var(--mono);
  color: var(--dim);
  text-transform: uppercase;
}
.constructor-trigger-dot {
  background: currentColor;
  border-radius: 50%;
  width: 8px;
  height: 8px;
}
</style>
