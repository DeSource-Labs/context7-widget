<template>
  <section id="load-on-first-interaction" class="lazy-loading-section" aria-labelledby="lazy-loading-heading">
    <div class="section-heading">
      <p class="eyebrow">Load when needed</p>
      <h2 id="lazy-loading-heading">Load on first interaction.</h2>
      <p>
        Show your help button right away. Download the conversation renderer and widget styles when a visitor opens
        chat, then keep the widget mounted so later opens retain the conversation and draft.
      </p>
      <p>
        The first open waits for that download. Keep both the widget and its stylesheet out of your initial imports to
        defer them together.
      </p>
    </div>

    <div class="lazy-loading__tabs" role="tablist" aria-label="Lazy loading framework">
      <button
        v-for="(example, index) in lazyLoadingExamples"
        :id="`lazy-${example.id}-tab`"
        :key="example.id"
        ref="frameworkTabs"
        aria-controls="lazy-loading-panel"
        :aria-selected="selectedIndex === index"
        :tabindex="selectedIndex === index ? 0 : -1"
        role="tab"
        type="button"
        @click="selectedIndex = index"
        @keydown="onTabKeydown($event, index)"
      >
        <img :src="`/img/${example.id}.png`" alt="" width="20" height="20" loading="lazy" />
        {{ example.label }}
      </button>
    </div>

    <div
      id="lazy-loading-panel"
      :key="selectedExample.id"
      :aria-labelledby="`lazy-${selectedExample.id}-tab`"
      class="lazy-loading__panel"
      role="tabpanel"
      tabindex="0"
    >
      <div class="lazy-loading__guidance">
        <div>
          <h3>{{ selectedExample.approach }}</h3>
          <p>{{ selectedExample.description }}</p>
          <div class="lazy-loading__links">
            <a :href="selectedExample.docsHref" target="_blank" rel="noopener noreferrer">
              Read the {{ selectedExample.label }} loading guide
              <SiteIcon name="arrow-square-out" :size="16" aria-hidden="true" />
            </a>
            <a
              v-if="selectedExample.exampleHref"
              :href="selectedExample.exampleHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              View runnable example
              <SiteIcon name="arrow-square-out" :size="16" aria-hidden="true" />
            </a>
          </div>
        </div>
        <ul>
          <li v-for="note in selectedExample.notes" :key="note">{{ note }}</li>
        </ul>
      </div>

      <div class="lazy-loading__snippets">
        <CodeBlock
          v-for="(snippet, index) in selectedExample.snippets"
          :id="`lazy-${selectedExample.id}-${index}`"
          :key="snippet.filename"
          :label="snippet.filename"
          :code="snippet.code"
        />
      </div>
      <p class="lazy-loading__setup">
        <a href="/#paths">Install your framework package</a> and replace <code>/owner/repo</code> with your Context7
        library id. Keep your help button outside the deferred component so visitors can activate it with a mouse,
        touch, or keyboard.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { lazyLoadingExamples } from '~/utils/lazy-loading';

const selectedIndex = ref(0);
const selectedExample = computed(() => lazyLoadingExamples[selectedIndex.value]!);
const frameworkTabs = useTemplateRef<HTMLButtonElement[]>('frameworkTabs');

// Nuxt restores the query string after hydrating the prerendered page.
const route = useRoute();
watch(
  () => route.query.framework,
  (framework) => {
    const index = lazyLoadingExamples.findIndex((item) => item.id === framework);
    if (index >= 0) selectedIndex.value = index;
  },
  { immediate: true }
);

async function onTabKeydown(event: KeyboardEvent, index: number) {
  const last = lazyLoadingExamples.length - 1;
  let next: number;
  switch (event.key) {
    case 'ArrowRight':
      next = index === last ? 0 : index + 1;
      break;
    case 'ArrowLeft':
      next = index === 0 ? last : index - 1;
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = last;
      break;
    default:
      return;
  }
  event.preventDefault();
  selectedIndex.value = next;
  await nextTick();
  frameworkTabs.value?.[next]?.focus();
}
</script>
