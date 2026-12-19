<script setup lang="ts">
import type { Context7Theme, Context7WidgetPreset } from '@desource/context7-widget';
import { buildLiveExampleUrl, LIVE_EXAMPLE_DEFAULTS, type LiveExampleOptions } from '~/utils/live-example';
import { snippetFor } from '~/utils/snippets';

useSeoMeta({
  title: 'Playground · DeSource Context7 Widget',
  description: 'Preview chat on desktop and mobile, adjust its appearance and copy the setup code for your framework.'
});

const { stack } = useIntegrations();
const dialog = useTemplateRef<HTMLDialogElement>('codeDialog');
const codeContent = useTemplateRef<HTMLElement>('codeContent');
const codeBody = useTemplateRef<HTMLElement>('codeBody');
const sections = ['Appearance', 'Content'] as const;
const presets = [
  'default',
  'minimal',
  'glass',
  'neo',
  'terminal',
  'brutalist'
] as const satisfies readonly Context7WidgetPreset[];
const themes = ['light', 'dark', 'auto'] as const satisfies readonly Context7Theme[];
const swatches = ['#7cffb2', '#54d9ed', '#719cff', '#bb96ff', '#fb83b5', '#ffac70'];
const defaults: LiveExampleOptions = {
  ...LIVE_EXAMPLE_DEFAULTS,
  library: '/owner/repo',
  title: 'Ask the docs',
  theme: 'dark',
  color: '#7cffb2',
  initialMessage: '',
  placeholder: '',
  launcherLabel: '',
  launcherVariant: 'icon',
  panelHeight: '',
  panelWidth: '',
  position: 'bottom-right',
  triggerMode: 'none',
  widgetId: ''
};

const form = ref({ ...defaults });
const panel = ref<(typeof sections)[number]>('Appearance');
const previewOnly = ref(false);
const previewOpen = ref(true);
const model = useTemplateRef('model');
const phone = ref(false);
const bright = ref(false);
const landscape = ref(false);
const resetKey = ref(0);

const options = computed(() => ({
  ...form.value,
  suggestions: form.value.suggestions.map((question) => question.trim()).filter(Boolean),
  title: form.value.title.trim() || defaults.title,
  library: form.value.library.trim() || defaults.library,
  launcherLabel:
    form.value.launcherLabel.trim() || (form.value.triggerMode === 'none' ? '' : LIVE_EXAMPLE_DEFAULTS.launcherLabel)
}));
const snippet = computed(() => {
  const { position, triggerMode, launcherVariant, defaultOpen, closeOnOutsideClick, backdrop } = options.value;
  return snippetFor(stack.value, {
    ...options.value,
    position: position === 'bottom-right' ? undefined : position,
    launcherVariant: triggerMode === 'none' && launcherVariant !== 'icon' ? launcherVariant : undefined,
    defaultOpen: position === 'inline' ? defaultOpen : defaultOpen || undefined,
    expandable: options.value.expandable || undefined,
    initialMessage: options.value.initialMessage || undefined,
    messageStyle: options.value.messageStyle === 'bubbles' ? 'bubbles' : undefined,
    suggestions: options.value.suggestions.length ? options.value.suggestions : undefined,
    closeOnOutsideClick: closeOnOutsideClick ? undefined : false,
    backdrop: position !== 'inline' && (backdrop || position === 'center') ? backdrop : undefined
  });
});

const preview = computed(() => {
  const { library } = options.value;
  return {
    ...options.value,
    library: library === defaults.library ? LIVE_EXAMPLE_DEFAULTS.library : library
  };
});
const liveUrl = computed(() => buildLiveExampleUrl(preview.value, bright.value ? 'light' : 'dark'));

watch(
  () => form.value.defaultOpen,
  (open) => {
    previewOpen.value = open;
  },
  { flush: 'sync' }
);

async function togglePreview(open: boolean) {
  previewOpen.value = open;
  await nextTick();
  model.value?.querySelector<HTMLElement>(open ? 'dialog' : '[aria-haspopup="dialog"]')?.focus({ preventScroll: true });
}

onMounted(() => {
  const compact = window.matchMedia('(max-width: 830px)');
  const sync = () => {
    previewOnly.value = compact.matches;
  };
  sync();
  compact.addEventListener('change', sync);
  onBeforeUnmount(() => compact.removeEventListener('change', sync));
});

function showCode() {
  dialog.value?.showModal();
  codeContent.value?.scrollTo(0, 0);
  codeBody.value?.scrollTo(0, 0);
}

function edit(section: (typeof sections)[number]) {
  panel.value = section;
  previewOnly.value = false;
}

function showPhone() {
  if (phone.value) return;
  landscape.value = window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches;
  phone.value = true;
}

function reset() {
  form.value = { ...defaults };
  previewOpen.value = true;
  panel.value = 'Appearance';
  previewOnly.value = window.matchMedia('(max-width: 830px)').matches;
  bright.value = false;
  phone.value = false;
  resetKey.value++;
}

function setHex(event: Event) {
  const input = event.target as HTMLInputElement;
  if (/^#[0-9a-f]{6}$/i.test(input.value)) form.value.color = input.value.toLowerCase();
  input.value = form.value.color.toUpperCase();
}
</script>

<template>
  <main id="main" class="lab workspace">
    <section class="labheading">
      <h1>Playground</h1>
      <div>
        <button aria-label="Reset" type="button" class="btn reset" @click="reset">
          <SiteIcon name="reset" :size="16" /> Reset
        </button>
        <button class="btn primary" type="button" aria-haspopup="dialog" @click="showCode">
          <SiteIcon name="code" /> Get code
        </button>
      </div>
    </section>
    <div class="workbench" :class="{ 'preview-only': previewOnly }">
      <div class="tabs" role="group" aria-label="Settings section">
        <button type="button" class="preview-tab" :aria-pressed="previewOnly" @click="previewOnly = true">
          Preview
        </button>
        <button
          v-for="section in sections"
          :key="section"
          type="button"
          :aria-pressed="!previewOnly && panel === section"
          @click="edit(section)"
        >
          {{ section }}
        </button>
      </div>
      <section class="preview" aria-label="Widget preview">
        <div class="labtools">
          <span><i aria-hidden="true"></i>Preview</span>
          <div class="switcher compact" role="group" aria-label="Preview width">
            <button title="Desktop" type="button" aria-label="Desktop" :aria-pressed="!phone" @click="phone = false">
              <SiteIcon name="desktop" :size="17" />
            </button>
            <button title="Mobile" type="button" aria-label="Mobile" :aria-pressed="phone" @click="showPhone">
              <SiteIcon name="phone" :size="17" />
            </button>
          </div>
          <div class="tools">
            <button
              v-if="phone"
              class="iconbtn"
              type="button"
              title="Rotate phone"
              aria-label="Rotate phone"
              :aria-pressed="landscape"
              @click="landscape = !landscape"
            >
              <SiteIcon name="rotate" />
            </button>
            <a
              class="iconbtn"
              :href="liveUrl"
              target="_blank"
              rel="noopener"
              aria-label="Open live preview in a new tab"
              title="Open live preview in a new tab"
              ><SiteIcon name="out" :size="17"
            /></a>
            <button
              class="iconbtn"
              type="button"
              title="Change canvas brightness"
              aria-label="Light canvas"
              :aria-pressed="bright"
              @click="bright = !bright"
            >
              <SiteIcon :name="bright ? 'moon' : 'sun'" />
            </button>
          </div>
        </div>
        <div class="canvas" :class="{ bright, phone }" :style="{ '--hue': form.color }">
          <i v-for="i in 4" :key="i" aria-hidden="true"></i>
          <PhonePreview v-if="phone" :url="liveUrl" :landscape="landscape" />
          <div
            v-else
            ref="model"
            class="model"
            :data-position="previewOpen ? undefined : form.position"
            :style="previewOpen ? { width: form.panelWidth } : undefined"
          >
            <button
              v-if="form.triggerMode === 'external'"
              v-show="!previewOpen"
              id="live-example-trigger"
              class="btn primary"
              type="button"
            >
              <SiteIcon name="ask" /> {{ preview.launcherLabel }}
            </button>
            <WidgetPreview :key="resetKey" :options="preview" :open="previewOpen" @update:open="togglePreview" />
          </div>
        </div>
      </section>
      <section class="settings" aria-label="Widget settings">
        <div v-if="panel === 'Appearance'" class="config">
          <fieldset>
            <legend>Preset</legend>
            <div class="presetbuttons">
              <button
                v-for="preset in presets"
                :key="preset"
                type="button"
                :aria-pressed="form.preset === preset"
                @click="form.preset = preset"
              >
                <span class="thumb" :class="preset" aria-hidden="true"
                  ><i><u></u><u></u><u></u></i></span
                >{{ preset }}
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Theme</legend>
            <div class="switcher themes">
              <button
                v-for="theme in themes"
                :key="theme"
                type="button"
                :aria-pressed="form.theme === theme"
                @click="form.theme = theme"
              >
                <SiteIcon :name="theme === 'light' ? 'sun' : theme === 'dark' ? 'moon' : 'desktop'" :size="15" />{{
                  theme
                }}
              </button>
            </div>
          </fieldset>
          <fieldset>
            <legend>Accent color</legend>
            <div class="swatches">
              <button
                v-for="color in swatches"
                :key="color"
                type="button"
                :aria-label="'Accent ' + color"
                :aria-pressed="color === form.color"
                :style="{ background: color }"
                @click="form.color = color"
              >
                <SiteIcon v-if="form.color === color" name="check" :size="15" />
              </button>
              <label class="custom" title="Custom color"
                ><input v-model="form.color" type="color" aria-label="Custom accent" /><span aria-hidden="true"
                  >+</span
                ></label
              >
            </div>
            <div class="hex">
              <i :style="{ background: form.color }" aria-hidden="true"></i>
              <input
                :value="form.color.toUpperCase()"
                aria-label="Accent hex"
                maxlength="7"
                spellcheck="false"
                @change="setHex"
                @keydown.enter.prevent="setHex"
              />
            </div>
          </fieldset>
        </div>
        <PlaygroundContent v-else :key="resetKey" v-model="form" :live-url="liveUrl" />
      </section>
    </div>

    <dialog ref="codeDialog" aria-labelledby="get-code" class="code" @click.self="dialog?.close()">
      <header class="modalhead">
        <h2 id="get-code"><SiteIcon name="code" :size="23" /> Get the code</h2>
        <button aria-label="Close" class="iconbtn" type="button" @click="dialog?.close()">
          <SiteIcon name="close" :size="21" />
        </button>
      </header>
      <div ref="codeContent" class="codecontent">
        <div class="codeoptions">
          <FrameworkTabs v-model="stack" />
          <InstallCommand v-if="snippet.packageName" :package-name="snippet.packageName" />
        </div>
        <section :key="stack" ref="codeBody" class="codeview" :aria-label="`${stack} setup code`" tabindex="0">
          <p>{{ snippet.caption }}</p>
          <CodeBlock :source="snippet.code" :label="snippet.file" numbered />
          <CodeBlock v-if="snippet.extra" :source="snippet.extra.code" :label="snippet.extra.file" />
        </section>
      </div>
      <NuxtLink
        class="textlink codeguide"
        :to="{ path: '/docs', query: { framework: stack.toLowerCase() } }"
        @click="dialog?.close()"
      >
        <SiteIcon name="book" /> Full installation guide <SiteIcon name="arrow" />
      </NuxtLink>
    </dialog>
  </main>
</template>

<style scoped>
.tools {
  display: flex;
  gap: 6px;
  color: var(--mute);
}

.tools a {
  display: flex;
  justify-content: center;
}
</style>
