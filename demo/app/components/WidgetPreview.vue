<script setup lang="ts">
import { renderMarkdown, type Context7WidgetLifecycleEventDetail } from '@desource/context7-widget/kit';
import { LIVE_EXAMPLE_DEFAULTS, type LiveExampleOptions } from '~/utils/live-example';

const { options } = defineProps<{ options?: LiveExampleOptions }>();
const messages = shallowRef<HTMLElement | null>(null);
const started = ref(false);
const library = computed(() => options?.library || LIVE_EXAMPLE_DEFAULTS.library);
const showExample = computed(() => !options?.initialMessage && !options?.suggestions.length);
const sample = computed(() => !started.value && showExample.value);
const example = renderMarkdown(`Yes. Give your button an ID, then pass its selector to the widget.

\`\`\`vue filename="app.vue"
<button id="help">Ask AI</button>
<Context7Widget
  library="/owner/repo"
  custom-trigger="#help" />
\`\`\``);

function ready({ widget }: Context7WidgetLifecycleEventDetail) {
  messages.value = widget.querySelector('[part="messages"]');
}
watch([library, () => options?.initialMessage], () => {
  started.value = false;
});
</script>

<template>
  <Context7Widget
    widget-id="inline-preview"
    :library="library"
    position="inline"
    :panel-width="options?.panelWidth || '100%'"
    :panel-height="options?.panelHeight || '475px'"
    :title="options?.title || 'Ask the docs'"
    :theme="options?.theme || 'dark'"
    :preset="options?.preset || 'glass'"
    :color="options?.color || '#7cffb2'"
    :expandable="options?.expandable ?? true"
    :header-icon="options ? options.headerIcon : '/logo/android-chrome-192x192.png'"
    :message-style="options?.messageStyle"
    :initial-message="showExample ? '' : options?.initialMessage || undefined"
    :suggestions="options?.suggestions"
    :placeholder="options ? options.placeholder : 'Ask about the widget…'"
    :close-on-outside-click="options?.closeOnOutsideClick"
    :launcher-label="options?.launcherLabel"
    :launcher-variant="options?.launcherVariant"
    @ready="ready"
    @question="started = true"
  />
  <!-- Display the example in the real panel without adding it to the conversation or request. -->
  <Teleport v-if="messages && sample" :to="messages">
    <div class="c7-message c7-message--user" part="message user-message">Can I use my own button in Nuxt?</div>
    <div class="c7-message c7-message--assistant" part="message assistant-message" v-html="example" />
  </Teleport>
  <span v-if="options" class="legend">{{ sample ? 'Sample conversation' : 'Live preview' }}</span>
</template>
