<template>
  <main id="main" class="docs workspace">
    <aside :class="{ navOpen }" aria-label="Documentation">
      <button
        class="docmobile"
        type="button"
        aria-controls="docmenu"
        :aria-expanded="navOpen"
        @click="navOpen = !navOpen"
      >
        <SiteIcon name="list" :size="16" /> Documentation <SiteIcon name="down" :size="14" />
      </button>
      <div id="docmenu" class="docmenu">
        <label class="find">
          <SiteIcon name="search" :size="16" />
          <input
            ref="field"
            v-model="search"
            placeholder="Search docs…"
            aria-label="Search docs"
            aria-keyshortcuts="/"
            @keydown.enter="searchFirst"
            @keydown.esc="search = ''"
          />
          <kbd>/</kbd>
        </label>
        <p v-if="!matches.length" role="status">No matching guides</p>
        <div v-for="group in groups" :key="group.name" class="docgroup">
          <h3>{{ group.name }}</h3>
          <NuxtLink v-for="guide in group.pages" :key="guide.path" :to="guide.path" @click="closeMenu">
            <SiteIcon :name="guide.icon" :size="16" />{{ guide.title }}
          </NuxtLink>
        </div>
        <div class="docgroup resources">
          <a
            href="https://github.com/DeSource-Labs/context7-widget#public-options"
            target="_blank"
            rel="noopener noreferrer"
          >
            <SiteIcon name="code" :size="16" />API reference <SiteIcon name="out" :size="13" />
          </a>
          <a href="https://context7.com/docs/overview" target="_blank" rel="noopener noreferrer">
            <SiteIcon name="context" :size="16" />Context7 docs <SiteIcon name="out" :size="13" />
          </a>
        </div>
      </div>
    </aside>

    <article class="article">
      <div class="crumb"><NuxtLink to="/docs">Docs</NuxtLink><SiteIcon name="right" :size="12" />{{ page.group }}</div>
      <h1>{{ page.title }}</h1>
      <p class="lead">{{ page.lead }}</p>
      <div v-if="install" class="callout">
        <SiteIcon name="info" :size="18" />
        <p>
          <b>Before you start</b><br />
          Claim your library on Context7, enable chat and allow your domain.
          <NuxtLink to="/docs/context7">Setup guide <SiteIcon name="arrow" :size="14" /></NuxtLink>
        </p>
      </div>
      <div v-if="install || lazy" class="tabs framework" role="group" aria-label="Integration">
        <button
          v-for="(item, index) in stacks"
          :key="item"
          ref="buttons"
          :aria-pressed="stack === item"
          type="button"
          @click="stack = item"
          @keydown="stepStack($event, index)"
        >
          <img :src="frameworkLogo(item)" alt="" />{{ item }}
        </button>
      </div>

      <section v-for="(step, i) in steps" :id="step.reference || 'step' + i" :key="step.title" class="step">
        <h2>
          <span>{{ i + 1 }}</span>{{ step.title }}
        </h2>
        <p v-if="step.body">{{ step.body }}</p>
        <CodeBlock
          v-if="step.source"
          :source="step.source"
          :label="step.label"
          :numbered="!!step.label && step.source.includes('\n')"
          :shell="!step.label"
        />
        <a v-if="step.link" class="textlink" :href="step.link.href" target="_blank" rel="noopener noreferrer">
          {{ step.link.text }} <SiteIcon name="out" :size="16" />
        </a>
        <LazyDocsReference v-if="step.reference" :kind="step.reference" />
        <LazyDeferredLoadingSection v-if="lazy && i === 0" :stack="stack" />
      </section>
      <NuxtLink class="textlink docnext" :to="install ? '/playground' : '/docs'">
        {{ install ? 'Open playground' : 'Installation' }} <SiteIcon name="arrow" />
      </NuxtLink>
    </article>

    <section class="outline" aria-label="On this page">
      <h3>On this page</h3>
      <div class="contents">
        <button
          v-for="(step, i) of steps"
          :key="step.title"
          type="button"
          :class="{ active: i === active }"
          :aria-current="i === active ? 'location' : undefined"
          @click="jump(i)"
        >
          {{ step.title }}
        </button>
      </div>
      <div class="outmore">
        <button type="button" aria-haspopup="dialog" :aria-expanded="chatOpen" @click="chatOpen = true">
          <SiteIcon name="ask" :size="16" />Ask about this page
        </button>
        <NuxtLink to="/playground"><SiteIcon name="lab" :size="16" />Open playground</NuxtLink>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { guides, installationSteps } from '~/utils/docs';
import { frameworkLogo } from '~/utils/snippets';

definePageMeta({ path: '/docs/:guide(context7|upgrade|triggers|lazy|assistant|presets|css|parts)?' });

const route = useRoute();
const { stack, stacks } = useIntegrations();
const chatOpen = useDocsChat();
const page = computed(() => guides.find((item) => item.path === route.path.replace(/\/$/, '')) ?? guides[0]!);
const install = computed(() => page.value.path === '/docs');
const lazy = computed(() => page.value.path === '/docs/lazy');
const steps = computed(() => page.value.steps ?? installationSteps(stack.value));
const active = ref(0);
const navOpen = ref(false);
const search = ref('');
const field = useTemplateRef<HTMLInputElement>('field');
const buttons = useTemplateRef<HTMLButtonElement[]>('buttons');

useSeoMeta({
  title: () => page.value.title + ' · DeSource Context7 Widget',
  description: () => page.value.lead
});

const matches = computed(() => {
  const term = search.value.trim().toLowerCase();
  return guides.filter(
    (guide) =>
      guide.title.toLowerCase().includes(term) || guide.steps?.some((step) => step.title.toLowerCase().includes(term))
  );
});
const groups = computed(() =>
  [...new Set(matches.value.map((guide) => guide.group))].map((name) => ({
    name,
    pages: matches.value.filter((guide) => guide.group === name)
  }))
);

function closeMenu() {
  navOpen.value = false;
  search.value = '';
  field.value?.blur();
}

function searchFirst() {
  const first = matches.value[0];
  if (!first) return;
  closeMenu();
  if (first.path === page.value.path) window.scrollTo(0, 0);
  else return navigateTo(first.path);
}

function focusSearch(event: KeyboardEvent) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented || chatOpen.value)
    return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  navOpen.value = true;
  nextTick(() => field.value?.focus());
}

function stepStack(event: KeyboardEvent, index: number) {
  const count = stacks.length;
  const destinations: Record<string, number> = {
    ArrowRight: (index + 1) % count,
    ArrowLeft: (index + count - 1) % count,
    Home: 0,
    End: count - 1
  };
  const next = destinations[event.key];
  if (next === undefined) return;
  event.preventDefault();
  stack.value = stacks[next]!;
  buttons.value?.[next]?.focus();
}

function heading(index: number) {
  return document.getElementById(steps.value[index]?.reference || 'step' + index);
}

function jump(index: number) {
  heading(index)?.scrollIntoView({ block: 'start' });
}

function trackSection() {
  const top = document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0;
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let current = 0;
  steps.value.forEach((_, index) => {
    const section = heading(index);
    if (section && section.getBoundingClientRect().top <= top + 60) current = index;
  });
  active.value = bottom && window.scrollY > 0 ? steps.value.length - 1 : current;
}

watch(page, closeMenu);
watch(steps, trackSection, { flush: 'post' });
onMounted(() => {
  window.addEventListener('keydown', focusSearch);
  window.addEventListener('scroll', trackSection, { passive: true });
  trackSection();
});
onUnmounted(() => {
  window.removeEventListener('keydown', focusSearch);
  window.removeEventListener('scroll', trackSection);
});
</script>
