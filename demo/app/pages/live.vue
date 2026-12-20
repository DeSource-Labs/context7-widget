<template>
  <main
    class="constructor-device live-example-page"
    :class="{ embedded, bright }"
    :data-preset="options.preset"
    :data-theme="options.theme"
    :style="deviceStyle"
  >
    <div class="live-example-stage">
      <div class="constructor-doc">
        <p v-if="embedded" class="eyebrow"><SiteIcon name="book" /> {{ options.library }}</p>
        <p v-else class="eyebrow">Live widget preview</p>
        <h1>{{ embedded ? 'Getting started' : options.title || 'Ask the docs' }}</h1>
        <p v-if="!embedded">{{ options.placeholder || 'Open the widget to try these settings.' }}</p>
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
        <WidgetPreview
          :key="route.fullPath"
          v-model:open="phoneOpen"
          :mode="embedded ? 'phone' : 'live'"
          :options="options"
        />
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { parseLiveExampleQuery } from '~/utils/live-example';

const route = useRoute();
const embedded = shallowRef<Record<string, string>>();
const query = computed(() => embedded.value ?? route.query);
const options = computed(() => parseLiveExampleQuery(query.value));
const bright = computed(() => query.value.canvas === 'light');
const phoneOpen = ref(true);

// Start with the panel visible. Keep its open state and conversation while styling it.
function syncPreview(event: MessageEvent) {
  if (event.source !== window.parent || event.origin !== window.location.origin) return;
  if (typeof event.data !== 'string' || !event.data.startsWith('/live?')) return;
  const next = Object.fromEntries(new URL(event.data, event.origin).searchParams);
  if (embedded.value && next.defaultOpen !== embedded.value.defaultOpen) phoneOpen.value = next.defaultOpen === 'true';
  embedded.value = next;
}

onMounted(() => {
  if (!window.frameElement?.hasAttribute('data-phone-preview')) return;
  window.addEventListener('message', syncPreview);
  window.parent.postMessage('preview-ready', window.location.origin);
});
onBeforeUnmount(() => window.removeEventListener('message', syncPreview));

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
  isolation: isolate;
  min-height: var(--vh-100);
  padding: clamp(1.5rem, 5vw, 6rem);
}
.live-example-page::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  height: var(--vh-cover, 100lvh);
  background:
    radial-gradient(
      ellipse at center,
      color-mix(in srgb, var(--constructor-accent, var(--mint)) 12%, transparent),
      transparent 70%
    ),
    radial-gradient(circle, var(--grid-dot, #ffffff18) 1px, transparent 1px) center/18px 18px,
    var(--bg);
}
.embedded {
  padding: 18px;
}
.live-example-page.bright {
  --bg: #e5ebe9;
  --grid-dot: #18383026;
  --panel: #ffffffae;
  --line: #1a3e3229;
  --mint: #036545;
  --dim: #465951;
  --mute: #38554c;
  color-scheme: light;
  color: #14241f;
}
.embedded .eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  letter-spacing: 0;
  text-transform: none;
}
.embedded h1 {
  font-size: 25px;
}
.embedded .constructor-doc {
  padding-block: 6px;
}
@container viewport (max-height: 400px) {
  .embedded .constructor-doc {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0;
  }
  .embedded h1 {
    font-size: 18px;
  }
}
.embedded .constructor-highlight-grid {
  padding: 14px;
  gap: 14px;
  font-size: 14px;
}
.embedded .live-example-stage {
  gap: 32px;
  max-width: none;
}
.live-example-stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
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
</style>
