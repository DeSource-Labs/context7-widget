<script setup lang="ts">
import type {
  Context7WidgetErrorEventDetail,
  Context7WidgetExpose,
  Context7WidgetQuestionEventDetail
} from '@desource/context7-widget-vue';
import { LIVE_EXAMPLE_DEFAULTS } from '~/utils/live-example';

const open = useDocsChat();
const preview = useDocsChatPreview();
const widget = useTemplateRef<Context7WidgetExpose>('widget');
const loadFailed = ref(false);

function onError({ question }: Context7WidgetErrorEventDetail) {
  // The panel displays request errors. Only a failed lazy import needs a separate alert.
  if (!question) onLoadFailure();
}

function onLoadFailure() {
  open.value = false;
  preview.value.request = null;
  loadFailed.value = true;
}

function onQuestion({ question }: Context7WidgetQuestionEventDetail) {
  if (preview.value.request?.question === question) preview.value.draft = '';
}

// Submit only the visitor's own words. The illustrated exchange is never sent to Context7.
watch(
  () => preview.value.request,
  (request) => {
    if (request?.question) void widget.value?.send(request.question).catch(onLoadFailure);
  },
  { flush: 'post' }
);
</script>

<template>
  <Context7Widget
    ref="widget"
    v-model:open="open"
    class="docs-chat"
    widget-id="site-docs"
    :library="LIVE_EXAMPLE_DEFAULTS.library"
    custom-trigger="#help"
    position="center"
    panel-width="min(500px, 92vw)"
    panel-height="min(588px, 90dvh)"
    :title="preview.request?.title ?? 'Ask the docs'"
    :theme="preview.request?.theme ?? 'dark'"
    :preset="preview.request?.preset ?? 'glass'"
    :color="preview.request?.color ?? '#7cffb2'"
    :style="{ '--c7-accent-contrast': preview.request?.contrast ?? '#071710' }"
    initial-message="Ask me about installing the DeSource Context7 Widget, styling the panel or opening chat from your own button."
    placeholder="Ask about the widget…"
    @close="preview.request = null"
    @question="onQuestion"
    @ready="loadFailed = false"
    @error="onError"
  />
  <div v-if="loadFailed" class="chat-error" role="alert">
    Couldn’t load the chat. Try again or reload the page.
    <button type="button" @click="loadFailed = false">Dismiss</button>
  </div>
</template>

<style scoped>
.docs-chat[theme='dark'][preset='glass'] {
  --c7-font-family: DM, system-ui, sans-serif;
  --c7-backdrop: #040806bb;
  --c7-backdrop-filter: blur(7px);
  --c7-border-color: #d1fbe02b;
  --c7-control-background: #0b100f8c;
  --c7-control-border: #a9beb751;
  --c7-footer-background: #121c19;
  --c7-header-background: #192824;
  --c7-message-assistant-background: transparent;
  --c7-message-assistant-color: #d3deda;
  --c7-muted-color: #a4aeac;
  --c7-panel-background: linear-gradient(125deg, #1a2926, #121a19 38%, #0e1918 73%, #14231f);
  --c7-spacing: clamp(14px, 4vw, 21px);
}
.docs-chat :deep([part='title']) {
  font-size: 17px;
}
.docs-chat :deep([part~='message']) {
  font-size: 15px;
  line-height: 1.55;
}
.docs-chat :deep([part~='assistant-message']) {
  max-width: 100%;
}
.docs-chat :deep([part='input']) {
  font-size: 16px;
}
.chat-error {
  position: fixed;
  z-index: 30;
  inset: auto 1rem 1rem;
  padding: 1rem;
  margin: auto;
  width: fit-content;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--bg);
}
.chat-error button {
  color: var(--mint);
  margin-inline-start: 1rem;
}
</style>
