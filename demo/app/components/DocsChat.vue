<script setup lang="ts">
import type { Context7WidgetErrorEventDetail } from '@desource/context7-widget-vue';
import { LIVE_EXAMPLE_DEFAULTS } from '~/utils/live-example';

const open = useDocsChat();
const loadFailed = ref(false);

function onError({ question }: Context7WidgetErrorEventDetail) {
  if (question) return;
  open.value = false;
  loadFailed.value = true;
}
</script>

<template>
  <Context7Widget
    v-model:open="open"
    widget-id="site-docs"
    :library="LIVE_EXAMPLE_DEFAULTS.library"
    custom-trigger="#help"
    position="center"
    panel-width="min(500px, 92vw)"
    panel-height="min(588px, 90dvh)"
    theme="dark"
    preset="glass"
    color="#7cffb2"
    header-icon="/logo/android-chrome-192x192.png"
    expandable
    initial-message="What would you like to know about the DeSource Context7 Widget?"
    :suggestions="['How do I install the widget?', 'Can I use my own button?', 'How do I customize the theme?']"
    @ready="loadFailed = false"
    @error="onError"
  />
  <div v-if="loadFailed" class="chat-error" role="alert">
    Couldn’t load the chat. Try again or reload the page.
    <button type="button" @click="loadFailed = false">Dismiss</button>
  </div>
</template>

<style scoped>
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
