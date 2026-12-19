# @desource/context7-widget-vue

[![Vue](https://img.shields.io/npm/v/@desource/context7-widget-vue?color=blue&logo=vue.js)](https://www.npmjs.com/package/@desource/context7-widget-vue)
[![Coverage](https://codecov.io/gh/DeSource-Labs/context7-widget/branch/main/graph/badge.svg)](https://codecov.io/gh/DeSource-Labs/context7-widget)
[![SonarCloud](https://sonarcloud.io/api/project_badges/measure?project=DeSource-Labs_context7-widget&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=DeSource-Labs_context7-widget)
[![Ask Context7](https://img.shields.io/badge/Ask%20Context7-059669.svg?logo=data:image/svg%2bxml;base64,PHN2ZyB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIHZpZXdCb3g9IjAgMCAyOCAyOCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTI0IDBINEMxLjc5MDg2IDAgMCAxLjc5MDg2IDAgNFYyNEMwIDI2LjIwOTEgMS43OTA4NiAyOCA0IDI4SDI0QzI2LjIwOTEgMjggMjggMjYuMjA5MSAyOCAyNFY0QzI4IDEuNzkwODYgMjYuMjA5MSAwIDI0IDBaIiBmaWxsPSIjRjdGMkU4IiBmaWxsLW9wYWNpdHk9IjAuNjUiLz4KPHBhdGggZD0iTTEwLjYgMTUuMjk5MkMxMC42IDE3LjQ5OTIgOS43MDAwNSAxOS4zOTkyIDguMjAwMDUgMjEuMDk5MkgxMS42VjIyLjc5OTJINi4zMDAwNVYyMS4xOTkyQzguMDAwMDUgMTkuMzk5MiA4LjYwMDA1IDE3Ljg5OTIgOC42MDAwNSAxNS4yOTkySDEwLjZaTTE3LjQgMTUuMjk5MkMxNy40IDE3LjQ5OTIgMTguMyAxOS4zOTkyIDE5LjggMjEuMDk5MkgxNi40VjIyLjc5OTJIMjEuN1YyMS4xOTkyQzIwIDE5LjM5OTIgMTkuNCAxNy44OTkyIDE5LjQgMTUuMjk5MkgxNy40Wk0xMC42IDEyLjY5OTJDMTAuNiAxMC40OTkyIDkuNzAwMDUgOC41OTkyMiA4LjIwMDA1IDYuODk5MjJIMTEuNlY1LjE5OTIySDYuMzAwMDVWNi43OTkyMkM4LjAwMDA1IDguNTk5MjIgOC42MDAwNSAxMC4wOTkyIDguNjAwMDUgMTIuNjk5MkgxMC42Wk0xNy40IDEyLjY5OTJDMTcuNCAxMC40OTkyIDE4LjMgOC41OTkyMiAxOS44IDYuODk5MjJIMTYuNFY1LjE5OTIySDIxLjdWNi43OTkyMkMyMCA4LjU5OTIyIDE5LjQgMTAuMDk5MiAxOS40IDEyLjY5OTJIMTcuNFoiIGZpbGw9ImJsYWNrIi8+Cjwvc3ZnPgo=)](https://context7.com/desource-labs/context7-widget)
[![Ask DeepWiki](https://img.shields.io/badge/Ask%20DeepWiki-1c398e.svg?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0iI2NiY2JjYiIgYXJpYS1oaWRkZW49InRydWUiPjxwYXRoIGQ9Ik0xOC42IDIwLjFxMS0uNiAyLjItLjZoLjNhNCA0IDAgMCAxIDIgLjdoLjJ2LjFsMSAxaC4xdi4yaC4xbC4xLjF2LjFxLjcgMSAuNyAyLjN0LS42IDIuMnYuMWwtLjIuMkE0IDQgMCAwIDEgMjMgMjhoLS4ydi4xbC0xLjQuNGgtLjVxLTEuMyAwLTIuMy0uNWwtNC4xLTIuNC04LjMgNC44djkuNWw4LjMgNC44IDguMi00LjhWMzVxMC0xLjIuNi0yLjJ2LS4xbC4yLS4yYTQgNCAwIDAgMSAxLjctMS41bDEuMy0uNGguNnExLjMgMCAyLjMuNmw0LjIgMi4zIDguMi00Ljd2LTkuNmwtOC4yLTQuNy00LjIgMi4zcS0xIC42LTIuMi42aC0uM2E0IDQgMCAwIDEtMi0uNmwtLjItLjEtMS0xaC0uMXYtLjJoLS4xbC0uMS0uMnYtLjFxLS43LTEtLjctMi4yVjguMmwtOC4yLTQuNy04LjMgNC43djkuNWw4LjIgNC44eiIvPjwvc3ZnPg==)](https://deepwiki.com/DeSource-Labs/context7-widget)
[![License](https://img.shields.io/badge/license-MIT-blue)](https://github.com/DeSource-Labs/context7-widget/blob/main/LICENSE)

Context7 docs chat, styled for your Vue app. Use your fonts, colors, and help
button, with a native component and a composable for opening chat from your UI.

## Why Use This Widget?

Context7 provides its docs widget and hosted AI answers for free. This project
adds a customizable interface around that service.

A docs assistant should fit the site around it. This package expands the official
Context7 widget’s basic visual options with presets, CSS variables, custom
triggers, and flexible layouts. Visitors get multiline questions, copyable code,
Stop and Retry controls, and chat that lets them scroll back and read.

Already using the official widget? [Switch the script URL](https://github.com/DeSource-Labs/context7-widget#existing-context7-widget-user)
or use the Vue component below with your existing Context7 library. New to
Context7? Add documentation answers where visitors evaluate your library and
start their first integration.

## What You Get

- A native `Context7Widget` component with typed props and events.
- A `useContext7Widget` composable and plugin for controls and app defaults.
- A trigger slot for your own button content, plus external trigger support.
- Shared widget styles in `styles.css` and the same core behavior as every package.

## Before You Start

Use a library you have claimed on Context7. In its **Admin → Chat** settings,
enable the widget, add your site's domain to the allowed domains, and save.
Replace `/owner/repo` in the examples with that library's id. A library being
indexed alone does not enable chat on your site.
See [Context7's widget setup](https://context7.com/docs/howto/chat-widget).

## Install

```bash
npm install @desource/context7-widget-vue
```

Import the stylesheet once in your application entry:

```ts
import '@desource/context7-widget-vue/styles.css';
```

In Nuxt, the equivalent global setup is:

```ts
export default defineNuxtConfig({
  css: ['@desource/context7-widget-vue/styles.css']
});
```

## Component

```vue
<script setup lang="ts">
import { Context7Widget, type Context7WidgetQuestionEventDetail } from '@desource/context7-widget-vue';
import '@desource/context7-widget-vue/styles.css';

function trackQuestion(detail: Context7WidgetQuestionEventDetail) {
  console.log(detail.library, detail.question);
}
</script>

<template>
  <Context7Widget library="/owner/repo" position="anchor" preset="glass" theme="auto" @question="trackQuestion" />
</template>
```

## Composable

```vue
<script setup lang="ts">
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
</script>

<template>
  <button type="button" @click="ask">Ask documentation</button>
</template>
```

Automatic mounting happens after the owner mounts. Call `send`, `open`, and
other controls from an event handler or after the widget is ready.

The composable exposes reactive `widget`, `isOpen`, `isBusy`, and `messages`
refs plus `mount`, `unmount`, `open`, `close`, `toggle`, `send`, `cancel`,
`retry`, `reset`, and `getMessages`. `mount(overrides)` also updates an existing owned
widget, and those overrides remain in effect when reactive source options
change. Owned widgets are removed with their owner by default; set
`removeOnUnmount: false` only when another part of the app will own cleanup.
Call the composable during component `setup`; imperative `mount()` is
browser-only. Programmatically rendered widgets inherit the owner app context
and defaults provided by `createContext7WidgetPlugin`.

Without `autoMount`, the composable uses a package-level registry rather than
Vue or DOM ancestry. It resolves the newest registration for `widgetId`, which
defaults to `default`; if no default registration exists, that lookup falls back
to the first available widget. Duplicate ids form a stack, so unmounting the
newest registration restores the previous one.

## Examples

Use `v-model:open` when a parent owns visibility:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Context7Widget } from '@desource/context7-widget-vue';
import '@desource/context7-widget-vue/styles.css';

const open = ref(false);
</script>

<template>
  <Context7Widget v-model:open="open" library="/owner/repo" position="center" preset="glass" backdrop custom-trigger />
</template>
```

Use `useContext7Widget({ autoMount: true })` for route actions, command
palettes, or other imperative flows. Try different settings in
the [playground](https://context7.desourcelabs.com/playground?framework=vue).

## Plugin

Register the native component under a custom name and provide app-wide defaults:

```ts
import { createApp } from 'vue';
import { createContext7WidgetPlugin } from '@desource/context7-widget-vue';

createApp(App)
  .use(
    createContext7WidgetPlugin({
      componentName: 'DocsWidget',
      defaults: {
        preset: 'glass',
        theme: 'auto'
      }
    })
  )
  .mount('#app');
```

Defaults are inherited by rendered Vue components and composable-owned widgets;
the plugin does not create a second widget. Plugin options are captured when the
plugin is created, so mutating the original options object later does not alter
installed application behavior.

## Controlled Open State

Omit `open` for state initialized by `defaultOpen`. Use `v-model:open` when the
parent owns visibility:

```vue
<Context7Widget v-model:open="docsOpen" library="/owner/repo" />
```

The component emits `update:open` as the controlled-state request. `open` and
`close` remain lifecycle notifications emitted only after an actual transition.

## Trigger Modes

```vue
<!-- Built-in floating launcher -->
<Context7Widget library="/owner/repo" />

<!-- Vue renders a package-managed button -->
<Context7Widget library="/owner/repo" custom-trigger launcher-label="Ask docs" />

<!-- Vue renders the button, you control its markup -->
<Context7Widget library="/owner/repo" custom-trigger>
  <template #trigger="{ label }">
    <span class="docs-dot" />
    <span>{{ label }}</span>
  </template>
</Context7Widget>

<!-- Bind to a button anywhere by id, with or without # -->
<button id="docs-help">Ask docs</button>
<Context7Widget library="/owner/repo" custom-trigger="docs-help" />

<!-- Full CSS selectors are supported too -->
<button class="docs-help">Ask docs</button>
<Context7Widget library="/owner/repo" custom-trigger=".docs-help" />

<!-- Vue refs and direct Elements are supported for external triggers -->
<button ref="docsHelp">Ask docs</button>
<Context7Widget library="/owner/repo" :custom-trigger="docsHelp" />
```

External custom triggers hide the Vue floating launcher only after they bind.
Missing or late-rendered selectors keep the launcher available and bind
automatically when the target appears.

## Deferred Loading

For an external button, import the lazy factory separately to keep the conversation renderer and widget CSS out of the initial bundle:

```vue
<script setup lang="ts">
import { createLazyContext7Widget } from '@desource/context7-widget-vue/lazy';

const LazyContext7Widget = createLazyContext7Widget(async () => {
  const [widget] = await Promise.all([
    import('@desource/context7-widget-vue'),
    import('@desource/context7-widget-vue/styles.css')
  ]);
  return widget.Context7Widget;
});
</script>

<template>
  <button id="docs-chat" type="button">Ask docs</button>
  <LazyContext7Widget custom-trigger="docs-chat" library="/owner/repo" />
</template>
```

The factory returns a component with the same props, events, slots, and exposed controls as `Context7Widget`. It binds external triggers after mount and loads the renderer on first activation, then retains it across closes. Bare IDs, CSS selectors, refs, and direct elements work. Repeated clicks while loading still toggle the requested open state.

`open()`, `send()`, `retry()`, controlled `open`, and `defaultOpen` also load the renderer. Built-in and slotted launchers load after mount because their markup belongs to the renderer. SSR emits a hidden placeholder; `ready` fires when the renderer mounts. Load failures emit `error`, and another activation retries the loader. A browser-cached chunk or stylesheet failure may require a page reload.

Controls remain effective during loading: `close()` cancels a pending open, and `cancel()` or `reset()` prevents queued `send()` and `retry()` calls from starting. Those calls resolve to `undefined` because no conversation request was sent. Each failed download emits one `error`, even when several controls requested it.

Keep widget styles inside the loader to defer CSS too. Importing the regular component, plugin, or composable elsewhere can bring the renderer into the initial bundle. The regular composable's programmatic mounting remains synchronous and eager. Nuxt users can enable the module's `lazy` option, which uses this factory and configures asset prefetching.

## Customization

To place the widget in an article, use `position="inline"`. It opens in the
page without moving keyboard focus. The lazy component loads on mount for
this mode unless you start closed with an external trigger.

```vue
<template>
  <Context7Widget
    library="/owner/repo"
    position="inline"
    header-icon="/logo.svg"
    expandable
    initial-message=""
    :suggestions="['How do I install it?', 'Show me a Vue example.']"
  />
</template>
```

Select a suggestion to fill the draft. Edit or send it when ready. An empty
`initial-message` hides the greeting. Pass `:header-icon="false"` to hide a
logo set by the plugin. On desktop, Expand opens a larger dialog and Escape
restores the panel without losing the conversation. Answers use the full
width by default. Set `message-style="bubbles"` to style both sides as bubbles.

The Vue component renders native Vue DOM under `.context7-widget`; it does not
mount the core custom element. Customize it with the shared CSS variables:

```css
.context7-widget[widget-id='docs'] {
  --c7-accent: #7cffb2;
  --c7-panel-background: #101513;
  --c7-panel-color: #f7f2e8;
  --c7-border-color: rgba(247, 242, 232, 0.18);
  --c7-panel-radius: 8px;
}

.context7-widget [part~='send-button'] {
  border-radius: 50%;
}
```

```css
.context7-widget-trigger {
  --c7-trigger-background: #111827;
  --c7-trigger-border: rgba(255, 255, 255, 0.16);
  --c7-trigger-color: #f8fafc;
  --c7-trigger-focus: rgba(124, 255, 178, 0.42);
  --c7-trigger-radius: 8px;
  --c7-trigger-shadow: none;
}
```

See the
[CSS variables](https://context7.desourcelabs.com/docs/css) and
[shadow parts](https://context7.desourcelabs.com/docs/parts) guides.

## Props And Events

The component accepts the same public widget options as the core package:
`library`, `theme`, `preset`, `position`, `color`, `customTrigger`, `backdrop`,
`closeOnOutsideClick`, `defaultOpen`, `expandable`, `headerIcon`, `initialMessage`, `labels`,
`messageStyle`, `suggestions`,
`launcherLabel`, `launcherVariant`, `linkBaseUrl`, `panelHeight`, `panelWidth`,
`placeholder`, `title`, and `widgetId`.

Use `labels` for partial localization of every visible and assistive string,
including attribution and library fallbacks. `Context7WidgetLabels` is exported
for typed dictionaries.
Relative Markdown links resolve against the Context7 library page unless
`linkBaseUrl` supplies a documentation origin.

Defaults are shared with core: `position="bottom-right"`, `preset="default"`,
`theme="auto"`, `launcher-variant="icon"`, and `widget-id="default"`. A centered
widget enables its backdrop unless `:backdrop="false"` is explicit.

Vue’s only prop-level difference is `customTrigger`:

| Value        | Behavior                                                   |
| ------------ | ---------------------------------------------------------- |
| omitted      | Render the built-in floating launcher                      |
| `true`       | Render the Vue-managed trigger and expose the trigger slot |
| id string    | Bind an external trigger by id, with or without `#`        |
| CSS selector | Bind the first matching external trigger                   |
| Element/ref  | Bind the provided external trigger element                 |

Vue events: `ready`, `open`, `close`, `cancel`, `question`, `first-token`,
`answer`, `answer-complete`, `tool-call`, `tool-result`, `error`, and
`update:open`.

Each handler receives the typed event detail as its only argument.

Component refs expose `open`, `close`, `toggle`, `send`, `cancel`, `retry`,
`reset`, `isOpen`, `isBusy`, `getMessages`, and `subscribe`. The composable adds
owned `mount`/`unmount` operations and reactive `widget`, `isOpen`, `isBusy`,
and `messages` refs. State listeners registered through `subscribe` are
isolated: if one throws, the error is reported without corrupting the request
or skipping the remaining listeners. Cancelling after answer tokens arrive
preserves the visible partial assistant message in `getMessages()` with
`status: 'cancelled'`.
`send()` resolves with a status result such as `complete`, `cancelled`, `error`,
`busy`, or `empty`.

While a response streams, the send arrow changes to a stop button. Set
`labels.sendQuestion` and `labels.stopResponse` to localize their accessible names.
The composer accepts multiline/code-paste input: Enter sends and Shift+Enter
inserts a newline. Completed answers and fenced code blocks can be copied, and
transport errors expose a retry action without duplicating the question.
Both built-in and external triggers receive `aria-controls`,
`aria-haspopup="dialog"`, and synchronized `aria-expanded`; attributes owned by
an external trigger are restored when it is unbound. Centered dialogs trap
focus, make outside content inert, and lock page scrolling, while non-modal
corner and anchored panels do not.

The component is SSR-safe. `useContext7Widget` can also be created during SSR,
but its imperative `mount()` method requires a browser document.

## Data Flow And Privacy

The browser posts the configured library id and current conversation messages
directly to `https://context7.com/api/v2/widget/chat`. DeSource Labs does not
proxy chat content. The package adds no analytics, cookies, or persistent
browser storage; conversation state remains in the mounted widget until
`reset()` or unmount. Emitted event payloads expose questions and answers to the
host application, so any logging, analytics, or persistence added there is the
integrator's data flow. Do not send secrets or sensitive personal data, and
review Context7's policies for backend processing and retention.

## Multiple Widgets And Packaging

Use a unique `widgetId` for each independently controlled widget. When duplicate
ids are mounted intentionally, the most recently mounted instance is resolved
and the previous instance becomes active again if the newer one unmounts.

The package exposes one JavaScript entry,
`@desource/context7-widget-vue`, containing the component, composable, plugin,
and public types. Styles are intentionally separate at
`@desource/context7-widget-vue/styles.css`; there are no component or composable
JavaScript subpaths. Vue and `@desource/context7-widget/kit` remain external
module dependencies, allowing the consuming app to deduplicate Vue and
tree-shake unused kit modules. The ESM entry and declarations are SSR-import
safe and validated with modern Node ESM and TypeScript bundler resolution.

## Related packages

- [`@desource/context7-widget`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/core) provides the browser custom element, drop-in script, TypeScript helpers, and shared headless engine.
- [`@desource/context7-widget-nuxt`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/nuxt) adds auto-imports, automatic styles, and app-wide defaults for Nuxt 3 and 4.
- [`@desource/context7-widget-react`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/react) provides a native React component, controlled open state, a programmatic hook, and custom triggers.
- [`@desource/context7-widget-svelte`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/svelte) provides a native Svelte 5 component, bindable open state, trigger snippets, and a reactive controller.
- [`@desource/context7-widget-angular`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/angular) provides a standalone Angular component, signals, application defaults, and injectable controls.
