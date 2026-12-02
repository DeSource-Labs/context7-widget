<template>
  <main class="examples-page">
    <SiteHero
      eyebrow="Examples"
      title="Try the widget before you install it."
      description="Find the look and placement that belong on your site. Preview your choices, try the chat, and copy the code for your framework or script tag."
      tone="blue"
      product-aria-label="Examples widget preview"
      :marquee-items="heroMarqueeItems"
      :nav-items="[
        { href: '/', label: 'Home' },
        { href: '#live', label: 'Widget builder' },
        { href: '#positions', label: 'Positions' },
        { href: '/customization', label: 'Customize' }
      ]"
    >
      <template #actions>
        <a class="button button--primary" href="#live">Build your widget</a>
        <a class="button button--ghost" href="#positions">See positions</a>
      </template>

      <template #product>
        <HeroWidgetDialog
          class="site-hero__dialog site-hero__dialog--examples"
          placeholder="Ask integration questions..."
          title="Context7 Widget Docs"
          tone="blue"
          :messages="[
            {
              kind: 'assistant',
              text: 'Try a preset and choose where chat opens on your page.'
            },
            { kind: 'user', text: 'Can I get the code for my framework?' },
            {
              kind: 'assistant',
              text: 'Yes. The builder generates your setup for Vue, Nuxt, React, Svelte, Angular, TypeScript, or a script tag.'
            }
          ]"
        />
      </template>
    </SiteHero>

    <section id="live" class="examples-section examples-section--constructor">
      <div class="section-heading">
        <p class="eyebrow">Widget builder</p>
        <h2>See it on the page before it goes on yours.</h2>
        <p>
          This is a working widget. Adjust its text, style, placement, and behavior in the live preview. When it feels
          right, choose your integration below and copy the code.
        </p>
        <p>
          To download the widget only when someone opens chat, follow the
          <a href="#load-on-first-interaction">load on first interaction guide</a> for your framework.
        </p>
        <p class="prerequisite">
          Before connecting your library, enable its widget in Context7's Admin → Chat settings and allow your site's
          domain.
          <a href="https://context7.com/docs/howto/chat-widget" target="_blank" rel="noopener noreferrer"
            >Setup instructions</a
          >.
        </p>
      </div>

      <div class="constructor-shell">
        <div class="constructor-controls" aria-label="Context7 widget builder controls">
          <div class="constructor-controls__header">
            <div>
              <span>Widget settings</span>
              <strong>{{ activeControlPanelLabel }}</strong>
            </div>
            <div class="constructor-control-tabs" role="tablist" aria-label="Control categories">
              <button
                v-for="panel in constructorControlPanels"
                :id="`constructor-${panel.value}-tab`"
                :key="panel.value"
                :aria-controls="`constructor-${panel.value}-panel`"
                :aria-selected="constructorControlPanel === panel.value"
                role="tab"
                type="button"
                @click="constructorControlPanel = panel.value"
              >
                {{ panel.label }}
              </button>
            </div>
          </div>

          <div
            v-show="constructorControlPanel === 'content'"
            id="constructor-content-panel"
            aria-labelledby="constructor-content-tab"
            class="constructor-controls__panel"
            role="tabpanel"
          >
            <div class="constructor-group constructor-group--full">
              <span>Identity</span>
              <div class="constructor-fields-grid constructor-fields-grid--identity">
                <label class="constructor-field constructor-field--wide" for="constructor-library">
                  Library
                  <input id="constructor-library" v-model="constructorLibrary" spellcheck="false" type="text" />
                </label>
                <label class="constructor-field" for="constructor-title">
                  Title
                  <input id="constructor-title" v-model="constructorTitle" type="text" />
                </label>
                <label class="constructor-field" for="constructor-widget-id">
                  Widget ID
                  <input id="constructor-widget-id" v-model="constructorWidgetId" spellcheck="false" type="text" />
                </label>
              </div>
            </div>

            <div class="constructor-group constructor-group--full">
              <span>Chat text</span>
              <div class="constructor-fields-grid">
                <label class="constructor-field" for="constructor-placeholder">
                  Placeholder
                  <input id="constructor-placeholder" v-model="constructorPlaceholder" type="text" />
                </label>
                <label class="constructor-field constructor-field--wide" for="constructor-message">
                  Initial message
                  <textarea id="constructor-message" v-model="constructorInitialMessage" rows="2" />
                </label>
              </div>
            </div>
          </div>

          <div
            v-show="constructorControlPanel === 'appearance'"
            id="constructor-appearance-panel"
            aria-labelledby="constructor-appearance-tab"
            class="constructor-controls__panel"
            role="tabpanel"
          >
            <div class="constructor-group">
              <span>Theme</span>
              <fieldset class="constructor-segmented" aria-label="Theme">
                <button
                  v-for="themeOption in themeOptions"
                  :key="themeOption"
                  :aria-pressed="constructorTheme === themeOption"
                  type="button"
                  @click="constructorTheme = themeOption"
                >
                  {{ themeOption }}
                </button>
              </fieldset>
            </div>

            <div class="constructor-group">
              <span>Preset</span>
              <select v-model="constructorPreset" aria-label="Preset">
                <option v-for="presetOption in presetOptions" :key="presetOption" :value="presetOption">
                  {{ presetOption }}
                </option>
              </select>
            </div>

            <div class="constructor-group constructor-group--full">
              <span>Accent</span>
              <fieldset class="constructor-swatches" aria-label="Accent color">
                <button
                  v-for="accentOption in accentOptions"
                  :key="accentOption.label"
                  :aria-label="accentOption.label"
                  :aria-pressed="constructorColor === accentOption.value"
                  :class="{ 'constructor-swatch--preset': !accentOption.value }"
                  :style="accentOption.swatch ? `--swatch: ${accentOption.swatch}` : undefined"
                  type="button"
                  @click="constructorColor = accentOption.value"
                >
                  <span v-if="!accentOption.value">preset</span>
                </button>
              </fieldset>
            </div>

            <div class="constructor-group constructor-group--full">
              <span>Panel size</span>
              <div class="constructor-size-grid">
                <label class="constructor-field" for="constructor-width">
                  Width
                  <input id="constructor-width" v-model="constructorPanelWidth" spellcheck="false" type="text" />
                </label>
                <label class="constructor-field" for="constructor-height">
                  Height
                  <input id="constructor-height" v-model="constructorPanelHeight" spellcheck="false" type="text" />
                </label>
              </div>
            </div>
          </div>

          <div
            v-show="constructorControlPanel === 'trigger'"
            id="constructor-trigger-panel"
            aria-labelledby="constructor-trigger-tab"
            class="constructor-controls__panel"
            role="tabpanel"
          >
            <div class="constructor-group">
              <span>Position</span>
              <select v-model="constructorPosition" aria-label="Position">
                <option v-for="positionOption in positionOptions" :key="positionOption" :value="positionOption">
                  {{ positionOption }}
                </option>
              </select>
            </div>

            <div class="constructor-group">
              <span>Launcher</span>
              <select
                v-model="constructorLauncherVariant"
                aria-label="Launcher variant"
                :disabled="constructorTriggerMode !== 'none'"
              >
                <option v-for="launcherOption in launcherOptions" :key="launcherOption" :value="launcherOption">
                  {{ launcherOption }}
                </option>
              </select>
              <p v-if="constructorTriggerMode !== 'none'" class="field-note">Available with the built-in trigger.</p>
              <label class="constructor-field" for="constructor-launcher-label">
                Label
                <input id="constructor-launcher-label" v-model="constructorLauncherLabel" type="text" />
              </label>
            </div>

            <div class="constructor-group constructor-group--full">
              <span>Trigger mode</span>
              <div class="constructor-trigger-modes">
                <button
                  v-for="mode in triggerModes"
                  :key="mode.value"
                  :aria-pressed="constructorTriggerMode === mode.value"
                  type="button"
                  @click="constructorTriggerMode = mode.value"
                >
                  <strong>{{ mode.label }}</strong>
                  <small>{{ mode.copy }}</small>
                </button>
              </div>
            </div>
          </div>

          <div
            v-show="constructorControlPanel === 'behavior'"
            id="constructor-behavior-panel"
            aria-labelledby="constructor-behavior-tab"
            class="constructor-controls__panel"
            role="tabpanel"
          >
            <div class="constructor-group constructor-group--full">
              <span>Behavior</span>
              <div class="constructor-toggles">
                <label class="constructor-toggle">
                  <input v-model="constructorBackdrop" type="checkbox" />
                  Backdrop
                </label>
                <label class="constructor-toggle">
                  <input v-model="constructorCloseOnOutsideClick" type="checkbox" />
                  Close outside
                </label>
                <label class="constructor-toggle">
                  <input v-model="constructorDefaultOpen" type="checkbox" />
                  Default open
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="constructor-preview">
          <div
            class="constructor-device"
            :data-preset="constructorPreset"
            :data-theme="constructorTheme"
            :style="constructorDeviceStyle"
          >
            <div class="constructor-device__bar">
              <span />
              <span />
              <span />
              <strong>Live preview · {{ constructorPreset }} · {{ constructorPosition }}</strong>
              <a
                class="constructor-device__open"
                :href="constructorLiveExampleUrl"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open selected live example in a new tab"
              >
                <SiteIcon name="arrow-square-out" :size="15" aria-hidden="true" />
                <span>Open in new tab</span>
              </a>
            </div>

            <iframe
              class="constructor-device__body"
              :src="constructorLiveExampleUrl"
              :title="`${constructorTitle} live preview`"
            />
          </div>

          <div class="constructor-code">
            <div class="constructor-code__tabs" role="tablist" aria-label="Integration code">
              <button
                v-for="option in constructorCodeOptions"
                :id="`constructor-code-${option.value}-tab`"
                :key="option.value"
                aria-controls="constructor-code-panel"
                :aria-selected="constructorCodeTarget === option.value"
                role="tab"
                type="button"
                @click="constructorCodeTarget = option.value"
              >
                {{ option.label }}
              </button>
            </div>
            <div
              id="constructor-code-panel"
              :aria-labelledby="`constructor-code-${constructorCodeTarget}-tab`"
              class="constructor-code__panel"
              role="tabpanel"
            >
              <CodeBlock
                :id="selectedConstructorCode.id"
                :header="false"
                :label="selectedConstructorCode.label"
                :code="selectedConstructorCode.code"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <DeferredLoadingSection />

    <section id="positions" class="examples-section examples-section--positions">
      <div class="section-heading">
        <p class="eyebrow">Placement</p>
        <h2>Put help where people reach for it.</h2>
        <p>
          Keep a familiar chat button in the corner, open a centered dialog for more space, or attach the panel to a
          help button in your navigation. Each option works with your site’s design.
        </p>
      </div>

      <div class="example-grid">
        <article class="example-card example-card--center">
          <div class="example-card__visual">
            <button id="example-center-trigger" class="example-trigger example-trigger--terminal" type="button">
              <SiteIcon name="magnifying-glass" :size="18" aria-hidden="true" />
              Open centered help
            </button>
            <div class="example-center-preview">
              <span />
              <strong>Terminal preset</strong>
              <p>Centered dialog with backdrop and outside-click close.</p>
            </div>
          </div>
          <CodeBlock id="example-center-code" label="Centered script" :code="centerScript" />
        </article>

        <article class="example-card example-card--anchor">
          <div class="example-card__visual">
            <div class="example-toolbar">
              <span>Your documentation</span>
              <button id="example-anchor-trigger" class="example-trigger" type="button">
                <SiteIcon name="chat-text" :size="18" aria-hidden="true" />
                Ask docs
              </button>
            </div>
            <div class="example-popover-preview">
              <span>Anchored to the trigger</span>
              <p>Open chat beside a help button in your navigation, dashboard, or support menu.</p>
            </div>
          </div>
          <CodeBlock id="example-anchor-code" label="Vue anchored trigger" :code="anchorVue" />
        </article>

        <article class="example-card example-card--corner">
          <div class="example-card__visual">
            <div class="corner-stage">
              <span class="corner-stage__page" />
              <button id="example-corner-trigger" class="example-trigger example-trigger--corner" type="button">
                <SiteIcon name="chat-text" :size="18" aria-hidden="true" />
                Open corner widget
              </button>
            </div>
            <div>
              <h3>Fixed corner</h3>
              <p>Keep docs help within reach as visitors explore the page. Try the button to open it.</p>
            </div>
          </div>
          <CodeBlock id="example-corner-code" label="Drop-in script replacement" :code="cornerScript" />
        </article>
      </div>
    </section>

    <section class="examples-section examples-section--matrix">
      <div class="section-heading">
        <p class="eyebrow">Customization examples</p>
        <h2>Choose a look to build on.</h2>
      </div>

      <div class="preset-strip">
        <article v-for="item in presetCards" :key="item.name" :class="['preset-card', `preset-card--${item.name}`]">
          <span>{{ item.name }}</span>
          <p>{{ item.copy }}</p>
        </article>
      </div>

      <div class="recipe-grid recipe-grid--expanded">
        <CodeBlock id="example-preset-color-code" label="Preset color fallback" :code="presetColorFallback" />
        <CodeBlock id="example-managed-trigger-code" label="Managed Vue trigger" :code="managedTriggerVue" />
        <CodeBlock id="example-slot-trigger-code" label="Trigger slot" :code="slotTriggerVue" />
        <CodeBlock id="example-external-trigger-code" label="External trigger id" :code="externalTriggerVue" />
        <CodeBlock id="example-react-trigger-code" label="Managed React trigger" :code="managedTriggerReact" />
        <CodeBlock id="example-css-code" label="CSS overrides" :code="cssOverrides" />
        <CodeBlock id="example-core-code" label="Core helper" :code="coreHelper" />
        <CodeBlock id="example-composable-code" label="Vue composable" :code="vueComposable" />
        <CodeBlock id="example-react-hook-code" label="React hook" :code="reactHook" />
        <CodeBlock id="example-nuxt-module-code" label="Nuxt module defaults" :code="nuxtModuleDefaults" />
        <CodeBlock id="example-svelte-controller-code" label="Svelte controller" :code="svelteController" />
        <CodeBlock id="example-angular-service-code" label="Angular service" :code="angularService" />
      </div>
    </section>

    <Context7Widget
      close-on-outside-click
      custom-trigger="#example-center-trigger"
      library="/desource-labs/context7-widget"
      panel-width="520px"
      position="center"
      preset="terminal"
      title="Centered Documentation Help"
      widget-id="examples-center"
    />

    <Context7Widget
      custom-trigger="#example-anchor-trigger"
      library="/desource-labs/context7-widget"
      panel-height="420px"
      panel-width="420px"
      position="anchor"
      preset="glass"
      title="Anchored Documentation Help"
      widget-id="examples-anchor"
    />

    <Context7Widget
      custom-trigger="#example-corner-trigger"
      library="/desource-labs/context7-widget"
      panel-height="440px"
      panel-width="420px"
      position="bottom-right"
      preset="neo"
      title="Corner Documentation Help"
      widget-id="examples-corner"
    />
  </main>
</template>

<script setup lang="ts">
import {
  buildContext7WidgetScriptTag,
  type Context7LauncherVariant,
  type Context7Position,
  type Context7Theme,
  type Context7WidgetPreset,
  type Context7WidgetScriptOptions
} from '@desource/context7-widget';
import { buildLiveExampleUrl, LIVE_EXAMPLE_DEFAULTS, type LiveExampleTriggerMode } from '~/utils/live-example';

const themeOptions = ['auto', 'light', 'dark'] as const satisfies readonly Context7Theme[];
const positionOptions = [
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
  'center',
  'anchor'
] as const satisfies readonly Context7Position[];
const presetOptions = [
  'default',
  'minimal',
  'glass',
  'neo',
  'terminal',
  'brutalist'
] as const satisfies readonly Context7WidgetPreset[];
const launcherOptions = ['icon', 'pill', 'badge'] as const satisfies readonly Context7LauncherVariant[];
const heroMarqueeItems = librariesArray.map(({ key, examplesHref, label, logo }) => ({
  key,
  href: examplesHref,
  label,
  logo
}));
const triggerModes = [
  { copy: 'Add your own text and icons to the widget’s button.', label: 'Custom content', value: 'slot' },
  { copy: 'Use a button rendered and controlled by the widget.', label: 'Managed button', value: 'managed' },
  { copy: 'Connect an existing button by its ID.', label: 'Existing button', value: 'external' },
  { copy: 'Use the built-in floating launcher.', label: 'Built-in', value: 'none' }
] as const;
const accentOptions = [
  { label: 'Preset color', swatch: '', value: '' },
  { label: 'Context7 green', swatch: '#7cffb2', value: '#7cffb2' },
  { label: 'Product blue', swatch: '#7ab8ff', value: '#7ab8ff' },
  { label: 'Action orange', swatch: '#ffb45e', value: '#ffb45e' },
  { label: 'Hot rose', swatch: '#ff6f91', value: '#ff6f91' }
] as const;
const constructorControlPanels = [
  { label: 'Content', value: 'content' },
  { label: 'Style', value: 'appearance' },
  { label: 'Trigger', value: 'trigger' },
  { label: 'Behavior', value: 'behavior' }
] as const;
const constructorCodeOptions = [
  { label: 'Vue', value: 'vue' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Angular', value: 'angular' },
  { label: 'widget.js', value: 'script' },
  { label: 'Core', value: 'core' }
] as const;

type ConstructorTriggerMode = LiveExampleTriggerMode;
type ConstructorControlPanel = (typeof constructorControlPanels)[number]['value'];
type ConstructorCodeTarget = (typeof constructorCodeOptions)[number]['value'];

const constructorLibrary = ref<string>(LIVE_EXAMPLE_DEFAULTS.library);
const constructorTitle = ref<string>(LIVE_EXAMPLE_DEFAULTS.title);
const constructorWidgetId = ref<string>(LIVE_EXAMPLE_DEFAULTS.widgetId);
const constructorInitialMessage = ref<string>(LIVE_EXAMPLE_DEFAULTS.initialMessage);
const constructorPlaceholder = ref<string>(LIVE_EXAMPLE_DEFAULTS.placeholder);
const constructorTheme = ref<Context7Theme>(LIVE_EXAMPLE_DEFAULTS.theme);
const constructorPosition = ref<Context7Position>(LIVE_EXAMPLE_DEFAULTS.position);
const constructorPreset = ref<Context7WidgetPreset>(LIVE_EXAMPLE_DEFAULTS.preset);
const constructorLauncherVariant = ref<Context7LauncherVariant>(LIVE_EXAMPLE_DEFAULTS.launcherVariant);
const constructorTriggerMode = ref<ConstructorTriggerMode>(LIVE_EXAMPLE_DEFAULTS.triggerMode);
const constructorColor = ref<string>(LIVE_EXAMPLE_DEFAULTS.color);
const constructorPanelWidth = ref<string>(LIVE_EXAMPLE_DEFAULTS.panelWidth);
const constructorPanelHeight = ref<string>(LIVE_EXAMPLE_DEFAULTS.panelHeight);
const constructorLauncherLabel = ref<string>(LIVE_EXAMPLE_DEFAULTS.launcherLabel);
const constructorBackdrop = ref<boolean>(LIVE_EXAMPLE_DEFAULTS.backdrop);
const constructorCloseOnOutsideClick = ref<boolean>(LIVE_EXAMPLE_DEFAULTS.closeOnOutsideClick);
const constructorDefaultOpen = ref<boolean>(LIVE_EXAMPLE_DEFAULTS.defaultOpen);
const constructorControlPanel = ref<ConstructorControlPanel>('content');
const constructorCodeTarget = ref<ConstructorCodeTarget>('vue');

const activeControlPanelLabel = computed(
  () => constructorControlPanels.find((panel) => panel.value === constructorControlPanel.value)?.label ?? 'Content'
);
const constructorUsesTriggerSlot = computed(() => constructorTriggerMode.value === 'slot');
const constructorDeviceStyle = computed(() => ({
  '--constructor-accent': constructorColor.value || undefined
}));
const constructorLiveExampleUrl = computed(() =>
  buildLiveExampleUrl({
    backdrop: constructorBackdrop.value,
    closeOnOutsideClick: constructorCloseOnOutsideClick.value,
    color: constructorColor.value,
    defaultOpen: constructorDefaultOpen.value,
    initialMessage: constructorInitialMessage.value,
    launcherLabel: constructorLauncherLabel.value,
    launcherVariant: constructorLauncherVariant.value,
    library: constructorLibrary.value,
    panelHeight: constructorPanelHeight.value,
    panelWidth: constructorPanelWidth.value,
    placeholder: constructorPlaceholder.value,
    position: constructorPosition.value,
    preset: constructorPreset.value,
    theme: constructorTheme.value,
    title: constructorTitle.value,
    triggerMode: constructorTriggerMode.value,
    widgetId: constructorWidgetId.value
  })
);

const constructorVueCode = computed(() => {
  const props = [
    vueStringProp('library', constructorLibrary.value),
    vueStringProp('title', constructorTitle.value),
    vueStringProp('initial-message', normalizeSnippetText(constructorInitialMessage.value)),
    vueStringProp('placeholder', constructorPlaceholder.value),
    vueStringProp('theme', constructorTheme.value),
    vueStringProp('position', constructorPosition.value),
    vueStringProp('preset', constructorPreset.value),
    vueStringProp('launcher-variant', constructorLauncherVariant.value),
    vueStringProp('launcher-label', constructorLauncherLabel.value),
    vueStringProp('panel-width', constructorPanelWidth.value),
    vueStringProp('panel-height', constructorPanelHeight.value),
    vueBooleanProp('backdrop', constructorBackdrop.value),
    vueBooleanProp('close-on-outside-click', constructorCloseOnOutsideClick.value),
    vueBooleanProp('default-open', constructorDefaultOpen.value),
    vueStringProp('widget-id', constructorWidgetId.value)
  ];

  if (constructorColor.value) {
    props.splice(7, 0, vueStringProp('color', constructorColor.value));
  }

  if (constructorTriggerMode.value === 'external') {
    props.splice(7, 0, vueStringProp('custom-trigger', 'docs-trigger'));
  } else if (constructorTriggerMode.value !== 'none') {
    props.splice(7, 0, 'custom-trigger');
  }

  const formattedProps = props.map((prop) => `    ${prop}`).join('\n');
  const componentOpen = `<Context7Widget\n${formattedProps}`;

  if (constructorUsesTriggerSlot.value) {
    return `  ${componentOpen}
  >
    <template #trigger="{ label }">
      <span class="docs-trigger-dot" />
      {{ label }}
    </template>
  </Context7Widget>`;
  }

  const component = `${componentOpen}
/>`;

  if (constructorTriggerMode.value === 'external') {
    return `<button id="docs-trigger" type="button">
  ${escapeText(constructorLauncherLabel.value)}
</button>

${component}`;
  }

  return component;
});

const constructorReactCode = computed(() => {
  const props = [
    reactStringProp('library', constructorLibrary.value),
    reactStringProp('title', constructorTitle.value),
    reactStringProp('initialMessage', normalizeSnippetText(constructorInitialMessage.value)),
    reactStringProp('placeholder', constructorPlaceholder.value),
    reactStringProp('theme', constructorTheme.value),
    reactStringProp('position', constructorPosition.value),
    reactStringProp('preset', constructorPreset.value),
    reactStringProp('launcherVariant', constructorLauncherVariant.value),
    reactStringProp('launcherLabel', constructorLauncherLabel.value),
    reactStringProp('panelWidth', constructorPanelWidth.value),
    reactStringProp('panelHeight', constructorPanelHeight.value),
    reactBooleanProp('backdrop', constructorBackdrop.value),
    reactBooleanProp('closeOnOutsideClick', constructorCloseOnOutsideClick.value),
    reactBooleanProp('defaultOpen', constructorDefaultOpen.value),
    reactStringProp('widgetId', constructorWidgetId.value)
  ];

  if (constructorColor.value) {
    props.splice(7, 0, reactStringProp('color', constructorColor.value));
  }

  if (constructorTriggerMode.value === 'external') {
    props.splice(7, 0, reactStringProp('customTrigger', '#docs-trigger'));
  } else if (constructorTriggerMode.value !== 'none') {
    props.splice(7, 0, 'customTrigger');
  }

  if (constructorTriggerMode.value === 'slot') {
    props.splice(
      8,
      0,
      `trigger={({ label }) => (
        <>
          <span className="docs-trigger-dot" />
          {label}
        </>
      )}`
    );
  }

  const component = `    <Context7Widget
${props.map((prop) => `      ${prop}`).join('\n')}
    />`;

  if (constructorTriggerMode.value === 'external') {
    return `<button id="docs-trigger" type="button">
  ${escapeText(constructorLauncherLabel.value)}
</button>

${component}`;
  }

  return component;
});

const constructorScriptCode = computed(() => {
  const scriptOptions: Context7WidgetScriptOptions = {
    async: true,
    backdrop: constructorBackdrop.value,
    closeOnOutsideClick: constructorCloseOnOutsideClick.value,
    color: constructorColor.value || undefined,
    customTrigger: constructorTriggerMode.value === 'external' ? '#docs-trigger' : undefined,
    defaultOpen: constructorDefaultOpen.value,
    initialMessage: normalizeSnippetText(constructorInitialMessage.value),
    launcherLabel: constructorLauncherLabel.value,
    launcherVariant: constructorLauncherVariant.value,
    library: constructorLibrary.value,
    panelHeight: constructorPanelHeight.value,
    panelWidth: constructorPanelWidth.value,
    placeholder: constructorPlaceholder.value,
    position: constructorPosition.value,
    preset: constructorPreset.value,
    theme: constructorTheme.value,
    title: constructorTitle.value,
    widgetId: constructorWidgetId.value
  };
  const scriptTag = formatScriptTag(buildContext7WidgetScriptTag(scriptOptions));

  if (constructorTriggerMode.value === 'external') {
    return `<button id="docs-trigger" type="button">
  ${escapeText(constructorLauncherLabel.value)}
</button>

${scriptTag}`;
  }

  if (constructorTriggerMode.value === 'managed' || constructorTriggerMode.value === 'slot') {
    return `<!-- Managed buttons and custom trigger content are framework-package features.
     With widget.js, provide your own trigger id if you want a custom trigger. -->

${scriptTag}`;
  }

  return scriptTag;
});

const constructorCoreCode = computed(() => {
  const entries: Array<[string, string | boolean | undefined]> = [
    ['library', constructorLibrary.value],
    ['title', constructorTitle.value],
    ['initialMessage', normalizeSnippetText(constructorInitialMessage.value)],
    ['placeholder', constructorPlaceholder.value],
    ['theme', constructorTheme.value],
    ['position', constructorPosition.value],
    ['preset', constructorPreset.value],
    ['color', constructorColor.value || undefined],
    ['customTrigger', constructorTriggerMode.value === 'external' ? '#docs-trigger' : undefined],
    ['launcherVariant', constructorLauncherVariant.value],
    ['launcherLabel', constructorLauncherLabel.value],
    ['panelWidth', constructorPanelWidth.value],
    ['panelHeight', constructorPanelHeight.value],
    ['backdrop', constructorBackdrop.value],
    ['closeOnOutsideClick', constructorCloseOnOutsideClick.value],
    ['defaultOpen', constructorDefaultOpen.value],
    ['widgetId', constructorWidgetId.value]
  ];
  const compactEntries = entries.filter((entry): entry is [string, string | boolean] => entry[1] !== undefined);

  const objectBody = compactEntries
    .map(([key, value]) => `  ${key}: ${typeof value === 'boolean' ? value : JSON.stringify(value)}`)
    .join(',\n');

  const prefix =
    constructorTriggerMode.value === 'none' || constructorTriggerMode.value === 'external'
      ? ''
      : `// Core accepts selector-based custom triggers. Managed triggers stay in native framework packages.\n\n`;

  return `import { mountContext7Widget } from "@desource/context7-widget";

${prefix}mountContext7Widget({
${objectBody}
});`;
});

const constructorNuxtCode = computed(
  () => `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@desource/context7-widget-nuxt"],
  context7Widget: { css: true }
});

<!-- Any Vue component: imports are automatic. -->
<template>
${constructorVueCode.value}
</template>`
);

const constructorSvelteCode = computed(() => {
  const props = [
    svelteStringProp('library', constructorLibrary.value),
    svelteStringProp('title', constructorTitle.value),
    svelteStringProp('initialMessage', normalizeSnippetText(constructorInitialMessage.value)),
    svelteStringProp('placeholder', constructorPlaceholder.value),
    svelteStringProp('theme', constructorTheme.value),
    svelteStringProp('position', constructorPosition.value),
    svelteStringProp('preset', constructorPreset.value),
    svelteStringProp('launcherVariant', constructorLauncherVariant.value),
    svelteStringProp('launcherLabel', constructorLauncherLabel.value),
    svelteStringProp('panelWidth', constructorPanelWidth.value),
    svelteStringProp('panelHeight', constructorPanelHeight.value),
    reactBooleanProp('backdrop', constructorBackdrop.value),
    reactBooleanProp('closeOnOutsideClick', constructorCloseOnOutsideClick.value),
    reactBooleanProp('defaultOpen', constructorDefaultOpen.value),
    svelteStringProp('widgetId', constructorWidgetId.value)
  ];

  if (constructorColor.value) props.splice(7, 0, svelteStringProp('color', constructorColor.value));
  if (constructorTriggerMode.value === 'external') {
    props.splice(7, 0, svelteStringProp('customTrigger', '#docs-trigger'));
  } else if (constructorTriggerMode.value !== 'none') {
    props.splice(7, 0, 'customTrigger');
  }

  const formattedProps = props.map((prop) => `  ${prop}`).join('\n');
  const componentOpen = `<Context7Widget\n${formattedProps}`;
  const component = constructorUsesTriggerSlot.value
    ? `${componentOpen}
>
  {#snippet trigger({ label })}
    <span class="docs-trigger-dot"></span> {label}
  {/snippet}
</Context7Widget>`
    : `${componentOpen}
/>`;

  return constructorTriggerMode.value === 'external'
    ? `<button id="docs-trigger" type="button">${escapeText(constructorLauncherLabel.value)}</button>\n\n${component}`
    : component;
});

const constructorAngularCode = computed(() => {
  const inputs = [
    angularStringInput('library', constructorLibrary.value),
    angularStringInput('title', constructorTitle.value),
    angularStringInput('initialMessage', normalizeSnippetText(constructorInitialMessage.value)),
    angularStringInput('placeholder', constructorPlaceholder.value),
    angularStringInput('theme', constructorTheme.value),
    angularStringInput('position', constructorPosition.value),
    angularStringInput('preset', constructorPreset.value),
    angularStringInput('launcherVariant', constructorLauncherVariant.value),
    angularStringInput('launcherLabel', constructorLauncherLabel.value),
    angularStringInput('panelWidth', constructorPanelWidth.value),
    angularStringInput('panelHeight', constructorPanelHeight.value),
    angularBooleanInput('backdrop', constructorBackdrop.value),
    angularBooleanInput('closeOnOutsideClick', constructorCloseOnOutsideClick.value),
    angularBooleanInput('defaultOpen', constructorDefaultOpen.value),
    angularStringInput('widgetId', constructorWidgetId.value)
  ];

  if (constructorColor.value) inputs.splice(7, 0, angularStringInput('color', constructorColor.value));
  if (constructorTriggerMode.value === 'external') {
    inputs.splice(7, 0, angularStringInput('customTrigger', '#docs-trigger'));
  } else if (constructorTriggerMode.value !== 'none') {
    inputs.splice(7, 0, '[customTrigger]="true"');
  }

  const formattedInputs = inputs.map((input) => `  ${input}`).join('\n');
  const componentOpen = `<context7-widget\n${formattedInputs}`;
  const component = constructorUsesTriggerSlot.value
    ? `${componentOpen}
>
  <span context7WidgetTrigger class="docs-trigger-dot">${escapeText(constructorLauncherLabel.value)}</span>
</context7-widget>`
    : `${componentOpen}
/>`;

  return constructorTriggerMode.value === 'external'
    ? `<button id="docs-trigger" type="button">${escapeText(constructorLauncherLabel.value)}</button>\n\n${component}`
    : component;
});

const selectedConstructorCode = computed(() => {
  if (constructorCodeTarget.value === 'script') {
    return {
      code: constructorScriptCode.value,
      id: 'constructor-script-code',
      label: '/widget.js'
    };
  }

  if (constructorCodeTarget.value === 'core') {
    return {
      code: constructorCoreCode.value,
      id: 'constructor-core-code',
      label: 'Core package'
    };
  }

  if (constructorCodeTarget.value === 'react') {
    return {
      code: `import { Context7Widget } from '@desource/context7-widget-react/component';
import '@desource/context7-widget-react/styles.css';

export function DocsHelp() {
  return (<>
${constructorReactCode.value}
  </>);
}`,
      id: 'constructor-react-code',
      label: 'React component'
    };
  }

  if (constructorCodeTarget.value === 'nuxt') {
    return {
      code: constructorNuxtCode.value,
      id: 'constructor-nuxt-code',
      label: 'Nuxt module'
    };
  }

  if (constructorCodeTarget.value === 'svelte') {
    return {
      code: componentScript('svelte') + '\n\n' + constructorSvelteCode.value,
      id: 'constructor-svelte-code',
      label: 'Svelte component'
    };
  }

  if (constructorCodeTarget.value === 'angular') {
    return {
      // ${JSON.stringify(constructorAngularCode.value)}
      code: `// In styles.css: @import '@desource/context7-widget-angular/styles.css';
import { Component } from '@angular/core';
import { Context7Widget, Context7WidgetTrigger } from '@desource/context7-widget-angular';

@Component({
  selector: 'docs-help',
  imports: [Context7Widget, Context7WidgetTrigger],
  template: \n\`${constructorAngularCode.value}\`
})
export class DocsHelp {}`,
      id: 'constructor-angular-code',
      label: 'Angular component'
    };
  }

  return {
    code: componentScript('vue') + `\n\n<template>\n${constructorVueCode.value}\n</template>`,
    id: 'constructor-vue-code',
    label: 'Vue component'
  };
});

function componentScript(framework: 'vue' | 'svelte'): string {
  return (
    `<script${framework === 'vue' ? ' setup' : ''}>
import { Context7Widget } from '@desource/context7-widget-${framework}';
import '@desource/context7-widget-${framework}/styles.css';
</scr` + 'ipt>'
  );
}

function vueStringProp(name: string, value: string): string {
  return `${name}="${escapeAttribute(value)}"`;
}

function vueBooleanProp(name: string, value: boolean): string {
  return `:${name}="${value}"`;
}

function reactStringProp(name: string, value: string): string {
  return `${name}="${escapeAttribute(value)}"`;
}

function svelteStringProp(name: string, value: string): string {
  return `${name}={${JSON.stringify(value)}}`;
}

function reactBooleanProp(name: string, value: boolean): string {
  return `${name}={${value}}`;
}

function angularStringInput(name: string, value: string): string {
  return `[${name}]='${escapeSingleQuotedExpression(JSON.stringify(value))}'`;
}

function angularBooleanInput(name: string, value: boolean): string {
  return `[${name}]="${value}"`;
}

function normalizeSnippetText(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeText(value: string): string {
  return value.replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeSingleQuotedExpression(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatScriptTag(scriptTag: string): string {
  const attributes =
    scriptTag
      .replace(/^<script\s+/, '')
      .replace(/><\/script>$/, '')
      .match(/[^\s=]+(?:="[^"]*")?/g) ?? [];

  return [`<script`, ...attributes.map((attribute) => `  ${attribute}`), `></scr` + `ipt>`].join('\n');
}

const centerScript =
  `<button id="docs-help">Open centered help</button>

<script
  async
  src="https://context7.desourcelabs.com/widget.js"
  data-library="/owner/repo"
  data-custom-trigger="#docs-help"
  data-position="center"
  data-preset="terminal"
  data-backdrop="true"
  data-close-on-outside-click="true"
></scr` + `ipt>`;

const anchorVue = `<button id="docs-trigger">Ask docs</button>

<Context7Widget
  library="/owner/repo"
  custom-trigger="docs-trigger"
  position="anchor"
  preset="glass"
  panel-height="420px"
  panel-width="420px"
/>`;

const cornerScript =
  `<script
  async
  src="https://context7.desourcelabs.com/widget.js"
  data-library="/owner/repo"
  data-preset="minimal"
  data-position="bottom-right"
  data-placeholder="Ask about the docs..."
></scr` + `ipt>`;

const presetColorFallback =
  `<script
  async
  src="https://context7.desourcelabs.com/widget.js"
  data-library="/owner/repo"
  data-preset="neo"
></scr` +
  `ipt>

<!-- data-color is omitted, so neo owns the button color. -->`;

const managedTriggerVue = `<Context7Widget
  library="/owner/repo"
  custom-trigger
  position="anchor"
  preset="glass"
  launcher-label="Ask docs"
/>`;

const slotTriggerVue = `<Context7Widget
  library="/owner/repo"
  custom-trigger
  position="anchor"
  preset="neo"
>
  <template #trigger="{ label, triggerId }">
    <span :data-trigger-id="triggerId" class="my-docs-button__dot" />
    {{ label }}
  </template>
</Context7Widget>`;

const externalTriggerVue = `<button id="docs-trigger">Ask docs</button>

<Context7Widget
  library="/owner/repo"
  custom-trigger="docs-trigger"
  position="anchor"
  panel-width="420px"
/>`;

const managedTriggerReact = `<Context7Widget
  library="/owner/repo"
  customTrigger
  position="anchor"
  preset="glass"
  launcherLabel="Ask docs"
  trigger={({ label }) => <span>{label}</span>}
/>`;

const cssOverrides = `context7-widget {
  --c7-accent: #ff6f91;
  --c7-panel-radius: 8px;
  --c7-launcher-radius: 8px;
}

context7-widget::part(send-button) {
  min-width: 5rem;
}`;

const coreHelper = `import { mountContext7Widget } from "@desource/context7-widget";

mountContext7Widget({
  library: "/owner/repo",
  position: "center",
  preset: "neo",
  backdrop: true,
  closeOnOutsideClick: true,
  launcherVariant: "pill",
  launcherLabel: "Ask docs"
});`;

const vueComposable =
  `<script setup lang="ts">
import { useContext7Widget } from '@desource/context7-widget-vue';
import '@desource/context7-widget-vue/styles.css';

const docs = useContext7Widget({
  autoMount: true,
  library: '/owner/repo',
  position: 'center',
  preset: 'terminal',
  widgetId: 'docs'
});

async function ask() {
  await docs.send('How do I customize the widget?');
  console.log(docs.isOpen.value, docs.isBusy.value, docs.messages.value);
}
</scr` +
  `ipt>

<template>
  <button type="button" @click="ask">Ask documentation</button>
</template>`;

const reactHook = `import { useContext7Widget } from '@desource/context7-widget-react/hook';
import '@desource/context7-widget-react/styles.css';

export function DocsHelp() {
  const docs = useContext7Widget({
    autoMount: true,
    library: '/owner/repo',
    position: 'center',
    preset: 'terminal',
    widgetId: 'docs'
  });

  return (
    <button type="button" disabled={!docs.widget} onClick={() => void docs.send('Show the recommended setup')}>
      Explain setup
    </button>
  );
}`;

const nuxtModuleDefaults = `export default defineNuxtConfig({
  modules: ["@desource/context7-widget-nuxt"],
  context7Widget: {
    defaults: {
      library: "/owner/repo",
      preset: "minimal",
      widgetId: "docs"
    }
  }
});`;

const svelteController =
  `<script lang="ts">
  import { onMount } from 'svelte';
  import { createContext7Widget } from '@desource/context7-widget-svelte';
  import '@desource/context7-widget-svelte/styles.css';

  const docs = createContext7Widget({
    library: '/owner/repo',
    position: 'center',
    preset: 'terminal'
  });

  onMount(() => {
    docs.mount();
    return docs.unmount;
  });
</scr` +
  `ipt>

<button onclick={() => docs.open()}>Open docs</button><p>{docs.messages.length} messages</p>`;

const angularService = `import { Component, inject } from '@angular/core';
import { Context7WidgetService } from '@desource/context7-widget-angular';

// Import the package stylesheet in your global styles.css.
@Component({
  selector: 'docs-help',
  template: '<button type="button" (click)="ask()">Explain setup</button>'
})
export class DocsHelp {
  private readonly docs = inject(Context7WidgetService);

  async ask() {
    this.docs.mount({ library: '/owner/repo', widgetId: 'docs', preset: 'minimal' });
    await this.docs.send('Show installation examples', 'docs');
  }
}`;

const presetCards = [
  { copy: 'Subtle borders and restrained colors.', name: 'minimal' },
  { copy: 'Translucent panels with a blurred backdrop.', name: 'glass' },
  { copy: 'Sharp edges, bold color, and offset shadows.', name: 'neo' },
  { copy: 'Monospace assistant for dev-tool pages.', name: 'terminal' },
  { copy: 'Heavy borders and high contrast.', name: 'brutalist' }
];
</script>
