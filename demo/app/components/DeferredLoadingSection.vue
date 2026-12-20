<template>
  <div :key="stack">
    <template v-if="example">
      <p>{{ example.description }}</p>
      <CodeBlock
        v-for="snippet in example.snippets"
        :key="snippet.filename"
        :label="snippet.filename"
        :source="snippet.code"
        numbered
      />
      <h3>{{ example.approach }}</h3>
      <ul>
        <li v-for="note in example.notes" :key="note">{{ note }}</li>
      </ul>
    </template>
    <p v-else>
      Render a help button before loading chat. When a visitor first presses it,
      {{ stack === 'Script' ? 'add the script tag' : 'import the TypeScript package dynamically' }} and open the widget.
      Keep the button on the page so Escape can return focus to it.
    </p>
    <div class="links">
      <a class="textlink" :href="guide" target="_blank" rel="noopener noreferrer">
        {{ stack }} loading guide <SiteIcon name="out" :size="15" />
      </a>
      <a
        v-if="example?.exampleHref"
        class="textlink"
        :href="example.exampleHref"
        target="_blank"
        rel="noopener noreferrer"
      >
        Runnable example <SiteIcon name="out" :size="15" />
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { lazyLoadingExamples } from '~/utils/lazy-loading';
import type { Stack } from '~/utils/snippets';

const props = defineProps<{ stack: Stack }>();
const example = computed(() => lazyLoadingExamples.find((item) => item.label === props.stack));
const guide = computed(
  () =>
    example.value?.docsHref ??
    'https://github.com/DeSource-Labs/context7-widget/blob/main/docs/INTEGRATION.md#load-the-' +
      (props.stack === 'Script' ? 'script' : 'typescript-package') +
      '-on-the-first-click'
);
</script>

<style scoped>
p {
  margin-top: 12px;
}
h3 {
  margin-top: 24px;
}
ul {
  font-size: 15px;
  color: var(--mute);
  line-height: 1.6;
  padding-left: 20px;
  margin-top: 12px;
}
li + li {
  margin-top: 8px;
}
.links {
  display: flex;
  flex-wrap: wrap;
  column-gap: 20px;
}
</style>
