<script setup lang="ts">
import type { Context7Theme, Context7WidgetPreset } from '@desource/context7-widget-vue';
import { CONTEXT7_URL, DESOURCE_LABS_URL, deSourceLabsLogoUrl } from '@desource/context7-widget/kit';

const props = withDefaults(
  defineProps<{
    name?: string;
    kind?: Context7WidgetPreset;
    theme?: Context7Theme;
    ink?: string;
    placeholder?: string;
    initialMessage?: string;
  }>(),
  {
    name: 'Ask the docs',
    kind: 'glass',
    theme: 'dark',
    ink: '#7cffb2'
  }
);

const open = useDocsChat();
const preview = useDocsChatPreview();
const hidden = ref(false);
const toggle = useTemplateRef<HTMLButtonElement>('toggle');
const input = useTemplateRef<HTMLInputElement>('input');
const prefersLight = ref(false);
const light = computed(() => props.theme === 'light' || (props.theme === 'auto' && prefersLight.value));
const title = computed(() => props.name.trim() || 'Ask the docs');
const contrast = computed(() => {
  const rgb = Number.parseInt(props.ink.slice(1), 16);
  const channel = (value: number) => {
    const n = (value & 255) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(rgb >> 16) + 0.7152 * channel(rgb >> 8) + 0.0722 * channel(rgb);
  return luminance > 0.179 ? '#071710' : '#fff';
});

const example = `<button id="help">Ask AI</button>
<Context7Widget
  library="/owner/repo"
  custom-trigger="#help" />`;

onMounted(() => {
  const preference = window.matchMedia('(prefers-color-scheme: light)');
  const update = () => {
    prefersLight.value = preference.matches;
  };
  update();
  preference.addEventListener('change', update);
  onBeforeUnmount(() => preference.removeEventListener('change', update));
});

async function togglePreview() {
  hidden.value = !hidden.value;
  await nextTick();
  (hidden.value ? toggle : input).value?.focus({ preventScroll: true });
}

function expand(question?: string) {
  if (open.value) return;
  preview.value.request = {
    title: title.value,
    theme: props.theme,
    preset: props.kind,
    color: props.ink,
    contrast: contrast.value,
    question
  };
  open.value = true;
}
</script>

<template>
  <button v-if="hidden" ref="toggle" class="btn primary preview-launcher" type="button" @click="togglePreview">
    <SiteIcon name="ask" /> {{ title }}
  </button>
  <section
    v-else
    class="chat"
    :class="[`skin-${kind}`, { light }]"
    :style="{ '--ink': ink, '--text-on': contrast }"
    aria-label="Example chat"
  >
    <div class="chattop">
      <SiteIcon name="context" :size="23" />
      <strong>{{ title }}</strong>
      <button class="iconbtn" type="button" aria-label="Expand chat" aria-haspopup="dialog" @click="expand()">
        <SiteIcon name="expand" :size="17" />
      </button>
      <button class="iconbtn" type="button" aria-label="Close preview" @click="togglePreview">
        <SiteIcon name="close" :size="19" />
      </button>
    </div>
    <div class="feed" role="group" aria-label="Example conversation">
      <div v-if="initialMessage?.trim()" class="reply welcome">{{ initialMessage }}</div>
      <template v-else>
        <div class="question">Can I use my own button in Nuxt?</div>
        <div class="reply">
          Yes. Give your button an ID, then pass its selector to the widget.
          <CodeBlock :source="example" label="app.vue" />
        </div>
      </template>
    </div>
    <form class="composer" @submit.prevent="expand(preview.draft.trim())">
      <input
        ref="input"
        v-model="preview.draft"
        aria-label="Ask about the DeSource Context7 Widget"
        :placeholder="placeholder?.trim() || 'Ask about the widget…'"
      />
      <button type="submit" aria-label="Send question" aria-haspopup="dialog"><SiteIcon name="up" :size="19" /></button>
    </form>
    <div class="credits">
      <a :href="CONTEXT7_URL" target="_blank" rel="noopener noreferrer"
        >Powered by <SiteIcon name="context" :size="14" /> Context7</a
      >
      <span aria-hidden="true">·</span>
      <a :href="DESOURCE_LABS_URL" target="_blank" rel="noopener noreferrer"
        >Enhanced by <img :src="deSourceLabsLogoUrl" alt="" /> DeSource</a
      >
    </div>
  </section>
</template>

<style scoped>
.preview-launcher {
  display: flex;
  margin-inline: auto;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
}
.welcome {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
