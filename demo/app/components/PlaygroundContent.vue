<script setup lang="ts">
import type { LiveExampleOptions } from '~/utils/live-example';

defineProps<{ liveUrl: string }>();
const form = defineModel<LiveExampleOptions>({ required: true });
const positions = ['bottom-right', 'bottom-left', 'top-right', 'top-left', 'center', 'anchor'] as const;
</script>

<template>
  <div class="config contentfields">
    <label>Panel title<input v-model="form.title" maxlength="80" type="text" /></label>
    <label
      >Context7 library<input v-model="form.library" spellcheck="false" placeholder="/owner/repo" type="text"
    /></label>
    <p>The sample uses the widget docs. Enter your library ID to use it in the live preview and setup code.</p>
    <NuxtLink to="/docs/context7" class="textlink">Connect your library <SiteIcon name="arrow" :size="16" /></NuxtLink>
    <details>
      <summary>Messages and size</summary>
      <label>Placeholder<input v-model="form.placeholder" placeholder="Ask about the docs..." /></label>
      <label
        >Welcome message<textarea v-model="form.initialMessage" rows="3" placeholder="Ask about {library}." />
      </label>
      <div class="pair">
        <label>Width<input v-model="form.panelWidth" placeholder="440px" /></label>
        <label>Height<input v-model="form.panelHeight" placeholder="460px" /></label>
      </div>
      <label>Widget ID<input v-model="form.widgetId" spellcheck="false" placeholder="default" /></label>
    </details>
    <details>
      <summary>Launcher and behavior</summary>
      <label
        >Position
        <select v-model="form.position">
          <option v-for="position in positions" :key="position">{{ position }}</option>
        </select>
      </label>
      <label
        >Trigger
        <select v-model="form.triggerMode">
          <option value="none">Built-in launcher</option>
          <option value="managed">Framework button</option>
          <option value="slot">Custom content</option>
          <option value="external">Existing button</option>
        </select>
      </label>
      <label v-if="form.triggerMode === 'none'"
        >Launcher style
        <select v-model="form.launcherVariant">
          <option value="icon">Icon</option>
          <option value="pill">Pill</option>
          <option value="badge">Badge</option>
        </select>
      </label>
      <label>Button label<input v-model="form.launcherLabel" placeholder="Ask docs" /></label>
      <label class="toggle"><input v-model="form.backdrop" type="checkbox" /> Show backdrop</label>
      <label class="toggle"><input v-model="form.closeOnOutsideClick" type="checkbox" /> Close on outside click</label>
      <label class="toggle"><input v-model="form.defaultOpen" type="checkbox" /> Open on page load</label>
    </details>
    <a :href="liveUrl" class="textlink" target="_blank" rel="noopener"
      >Open live preview <SiteIcon name="out" :size="16"
    /></a>
  </div>
</template>

<style scoped>
details {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  font-size: 14px;
}
summary {
  cursor: pointer;
  font-weight: 550;
}
summary:hover {
  color: var(--mint);
}
details[open] summary {
  margin-bottom: 16px;
}
.pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
textarea,
select {
  display: block;
  margin-top: 9px;
  width: 100%;
  font: inherit;
  font-weight: 400;
  background: var(--bg);
  color: inherit;
  border-radius: 7px;
  border: 1px solid #fff2;
  padding: 10px 12px;
  resize: vertical;
}
.contentfields .toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-weight: 400;
}
.toggle input {
  margin: 0;
  width: auto;
  accent-color: var(--mint);
}
</style>
