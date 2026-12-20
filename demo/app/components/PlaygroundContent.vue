<script setup lang="ts">
import type { LiveExampleOptions } from '~/utils/live-example';

defineProps<{ liveUrl: string }>();
const form = defineModel<LiveExampleOptions>({ required: true });
const positions = ['bottom-right', 'bottom-left', 'top-right', 'top-left', 'center', 'anchor', 'inline'] as const;
function setSuggestions(event: Event) {
  form.value.suggestions = (event.target as HTMLTextAreaElement).value.split('\n');
}
</script>

<template>
  <div class="config contentfields">
    <label>Panel title<input v-model="form.title" maxlength="80" type="text" /></label>
    <label
      >Context7 library<input v-model="form.library" spellcheck="false" placeholder="/owner/repo" type="text"
    /></label>
    <p>
      The sample shows a Nuxt example. Questions go to your library, or to the widget docs if you leave /owner/repo
      unchanged.
    </p>
    <NuxtLink to="/docs/context7" class="textlink">Connect your library <SiteIcon name="arrow" :size="16" /></NuxtLink>
    <details>
      <summary>Messages and size <SiteIcon name="down" :size="16" /></summary>
      <label
        >Header logo URL<input v-model.lazy="form.headerIcon" type="url" placeholder="https://example.com/logo.svg"
      /></label>
      <label
        >Message style<select v-model="form.messageStyle">
          <option value="conversation">Conversation</option>
          <option value="bubbles">Bubbles</option>
        </select></label
      >
      <label class="toggle"><input v-model="form.expandable" type="checkbox" /> Allow expansion on desktop</label>
      <label
        >Suggested questions, one per line<textarea
          :value="form.suggestions.join('\n')"
          rows="3"
          placeholder="How do I get started?"
          @input="setSuggestions"
        />
      </label>
      <label>Placeholder<input v-model="form.placeholder" placeholder="Ask a question…" /></label>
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
      <summary>Launcher and behavior <SiteIcon name="down" :size="16" /></summary>
      <p>Close the preview to see your launcher. Use phone mode or the live preview to check panel placement.</p>
      <label
        >Position
        <select v-model="form.position" @change="form.defaultOpen = form.position === 'inline'">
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
      <label v-if="form.position !== 'inline'" class="toggle"
        ><input v-model="form.backdrop" type="checkbox" /> Show backdrop</label
      >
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
  margin-top: 8px;
  border-top: 1px solid var(--line);
  font-size: 14px;
}
details:first-of-type {
  margin-top: 20px;
}
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  cursor: pointer;
  font-weight: 550;
}
summary::-webkit-details-marker {
  display: none;
}
summary svg {
  transition: rotate 180ms;
}
details[open] summary svg {
  rotate: 180deg;
}
summary:hover {
  color: var(--mint);
}
details > p {
  margin-bottom: 16px;
}
details[open] summary {
  margin-bottom: 8px;
}
.pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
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
