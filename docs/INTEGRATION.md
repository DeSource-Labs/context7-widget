# Integration Guide

Make Context7’s documentation assistant fit your product’s design. This guide
covers the one-URL migration from the official widget, branded script installs,
and native framework integrations.

Context7 provides the docs widget, search, and AI answers for free. This
free, open-source upgrade gives you control over fonts, colors, placement, and
the chat experience. For new users, it puts answers to setup and integration
questions where visitors are already exploring your product.

## Before You Start

Use a library you have claimed on Context7. In its **Admin → Chat** settings,
enable the widget, add your site's domain to the allowed domains, and save.
Replace `/owner/repo` in the examples with that library's id. A library being
indexed alone does not enable chat on your site.
See [Context7's widget setup](https://context7.com/docs/howto/chat-widget).

## Which Integration Should I Use?

| Project type                     | Recommended path                        |
| -------------------------------- | --------------------------------------- |
| Existing Context7 script install | Replace only the script URL             |
| Static docs or marketing page    | Use `/widget.js`                        |
| Docusaurus, Astro, or plain Vite | Use `/widget.js` in the root layout     |
| Product app with custom controls | Use `@desource/context7-widget`         |
| Vue 3 app                        | Use `@desource/context7-widget-vue`     |
| Nuxt 3 or 4 app                  | Use `@desource/context7-widget-nuxt`    |
| React or Next.js app             | Use `@desource/context7-widget-react`   |
| Svelte 5 or SvelteKit app        | Use `@desource/context7-widget-svelte`  |
| Angular 19–22 app                | Use `@desource/context7-widget-angular` |

## Data Flow And Privacy

All package surfaces use the same browser transport. When a visitor sends a
question, the browser posts the configured `libraryName` and the current
conversation messages to `https://context7.com/api/v2/widget/chat`. Each
message includes its id, role, content, and an equivalent text part. Theme,
preset, position, `widgetId`, and other presentation options are not included
in the chat request.

The request does not pass through DeSource Labs. Loading the optional hosted
script is a separate file request to `context7.desourcelabs.com`; npm package
users do not make that request. The widget itself adds no analytics, cookies,
`localStorage`, or `sessionStorage`, and keeps the conversation in memory until
the widget is released; `reset()` clears it explicitly.

Questions and answers are exposed in public widget events. If the host
application forwards those events to analytics, logging, or support systems,
that is a separate application-controlled data flow. Avoid submitting secrets
or sensitive personal data and consult Context7's terms and privacy practices
for backend processing and retention.

## Drop-In Replacement

Official Context7:

```html
<script async src="https://context7.com/widget.js" data-library="/owner/repo"></script>
```

Replace it with this widget:

```html
<script async src="https://context7.desourcelabs.com/widget.js" data-library="/owner/repo"></script>
```

Your Context7 library and allowed-domain settings carry over. Once the script
is replaced, choose a preset or apply your own CSS. Chat requests continue to
go directly to `https://context7.com`.

## Branded Script Install

```html
<script
  async
  src="https://context7.desourcelabs.com/widget.js"
  data-library="/owner/repo"
  data-position="anchor"
  data-preset="glass"
  data-theme="auto"
  data-placeholder="Ask about setup, API usage, or examples..."
></script>
```

Omit `data-color` when you want the selected preset to own the action color. Set
`data-color` only for a brand override.

## Custom Trigger

Use a custom trigger when the assistant belongs to an existing button, command
menu, help item, or navigation action.

```html
<button id="docs-chat">Ask docs</button>

<script
  async
  src="https://context7.desourcelabs.com/widget.js"
  data-library="/owner/repo"
  data-custom-trigger="#docs-chat"
  data-position="anchor"
  data-preset="minimal"
></script>
```

With `position="anchor"`, the panel opens above the trigger by default and flips
below when the upper side cannot fit it. When neither side can fit the requested
height, it uses the roomier side. The panel's height and width are constrained
to the visible viewport, including mobile browser and on-screen-keyboard
viewport changes.

## Centered Help Dialog

Use `center` when the user intentionally asks for help, for example from an
onboarding flow, command palette, empty state, or support menu.

```html
<button id="docs-help">Open docs help</button>

<script
  async
  src="https://context7.desourcelabs.com/widget.js"
  data-library="/owner/repo"
  data-custom-trigger="#docs-help"
  data-position="center"
  data-preset="terminal"
  data-backdrop="true"
  data-close-on-outside-click="true"
></script>
```

## Core TypeScript

```bash
npm install @desource/context7-widget
```

```ts
import { defineContext7Widget, mountContext7Widget, buildContext7WidgetScriptTag } from '@desource/context7-widget';

defineContext7Widget();

mountContext7Widget({
  library: '/owner/repo',
  theme: 'auto',
  position: 'center',
  preset: 'glass',
  backdrop: true,
  closeOnOutsideClick: true
});

const script = buildContext7WidgetScriptTag({
  library: '/owner/repo',
  customTrigger: '#docs-chat',
  position: 'anchor'
});
```

## Vue

```bash
npm install @desource/context7-widget-vue
```

```vue
<script setup lang="ts">
import { Context7Widget, type Context7WidgetQuestionEventDetail } from '@desource/context7-widget-vue';
import '@desource/context7-widget-vue/styles.css';

function trackQuestion(detail: Context7WidgetQuestionEventDetail) {
  analytics.track('Docs question', {
    library: detail.library,
    question: detail.question
  });
}
</script>

<template>
  <Context7Widget
    library="/owner/repo"
    position="anchor"
    preset="glass"
    custom-trigger
    launcher-label="Ask docs"
    @question="trackQuestion"
  />
</template>
```

Composable:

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

For parent-owned visibility, use Vue's controlled API:

```vue
<Context7Widget v-model:open="docsOpen" library="/owner/repo" />
```

## Nuxt

```bash
npm install @desource/context7-widget-nuxt
```

Register the module once. Defaults apply to every auto-imported component and
composable, while instance props still win:

```ts
export default defineNuxtConfig({
  modules: ['@desource/context7-widget-nuxt'],
  context7Widget: {
    defaults: {
      library: '/owner/repo',
      preset: 'glass',
      theme: 'auto'
    }
  }
});
```

```vue
<template>
  <Context7Widget position="anchor" custom-trigger />
</template>
```

The module adds the Vue stylesheet before application CSS and auto-imports
`Context7Widget` and `useContext7Widget`. Set `component`, `composable`, or `css`
to `false` when that integration is unused.

## React

```bash
npm install @desource/context7-widget-react
```

```tsx
import { useState } from 'react';
import { Context7Widget } from '@desource/context7-widget-react/component';
import '@desource/context7-widget-react/styles.css';

export function DocsAssistant() {
  const [open, setOpen] = useState(false);

  return (
    <Context7Widget
      library="/owner/repo"
      open={open}
      onOpenChange={setOpen}
      position="anchor"
      preset="glass"
      customTrigger
      onQuestion={(detail) => analytics.track('Docs question', detail)}
    />
  );
}
```

Hook-owned programmatic widget:

```tsx
import { useContext7Widget } from '@desource/context7-widget-react/hook';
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
}
```

Without `autoMount`, the hook resolves the newest React registration for its
`widgetId`; this is a package-level registry, not a DOM ancestry lookup. The id
defaults to `default`, and if that registration is absent the default lookup
falls back to the first available widget. If duplicate ids are intentional,
unmounting the newest registration restores the previous one.

## Svelte

```bash
npm install @desource/context7-widget-svelte
```

```svelte
<script lang="ts">
  import { Context7Widget } from '@desource/context7-widget-svelte';
  import '@desource/context7-widget-svelte/styles.css';

  let open = $state(false);
</script>

<Context7Widget
  bind:open
  library="/owner/repo"
  position="anchor"
  preset="glass"
  customTrigger
  onQuestion={(detail) => analytics.track('Docs question', detail)}
/>
```

Use `createContext7Widget` for reactive programmatic control. Component and
controller imports are SSR-safe; DOM work begins only after mount.

## Angular

```bash
npm install @desource/context7-widget-angular
```

Import `@desource/context7-widget-angular/styles.css` once, then add the
standalone component:

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Context7Widget, type Context7WidgetQuestionEventDetail } from '@desource/context7-widget-angular';

@Component({
  selector: 'app-docs-assistant',
  standalone: true,
  imports: [Context7Widget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <context7-widget
      library="/owner/repo"
      position="anchor"
      preset="glass"
      [customTrigger]="true"
      (question)="trackQuestion($event)"
    />
  `
})
export class DocsAssistant {
  trackQuestion(detail: Context7WidgetQuestionEventDetail): void {
    analytics.track('Docs question', detail);
  }
}
```

`Context7WidgetService` exposes signal state and imperative mount, open, send,
cancel, retry, reset, and unmount controls. Add `provideContext7Widget(...)` to
`bootstrapApplication` or route providers for defaults without mounting
anything.

## Next.js App Router

The native React entries preserve `"use client"`, so
`@desource/context7-widget-react/component` can establish the client boundary
when imported from an App Router tree. Alternatively, add the hosted custom
element script in `app/layout.tsx`:

```tsx
import Script from 'next/script';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://context7.desourcelabs.com/widget.js"
          data-library="/owner/repo"
          data-preset="minimal"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
```

## Docusaurus

Add the script in `docusaurus.config.js`:

```js
export default {
  scripts: [
    {
      src: 'https://context7.desourcelabs.com/widget.js',
      async: true,
      'data-library': '/owner/repo',
      'data-preset': 'minimal'
    }
  ]
};
```

## Deferred Loading

If most visitors leave chat closed, put your help button on the initial page
and load the widget and its stylesheet when someone presses it. Keep the
component mounted after closing so conversation history and drafts survive.
The first open waits for the download. Later opens reuse the mounted widget.

This keeps the widget stylesheet off the initial rendering path. Code
splitting can still add framework code at startup, especially in small
Angular and Svelte apps. [Compare both downloads](../COMPARISON.md#what-loads-and-what-runs)
before choosing between the built-in launcher and a deferred install.

| Integration                                                                             | Loading boundary                                                                          |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [Vue](../packages/vue/README.md#deferred-loading)                                       | `createLazyContext7Widget` from `/lazy`; the caller supplies the renderer and CSS import. |
| [Nuxt](../packages/nuxt/README.md#defer-loading-until-an-external-trigger-is-activated) | `lazy: true` uses the Vue factory and handles CSS and prefetch configuration.             |
| [React](../packages/react/README.md#load-on-first-interaction)                          | `lazy` and `Suspense` around a component that imports the widget and CSS.                 |
| [Svelte](../packages/svelte/README.md#load-on-first-interaction)                        | An await block imports a component that owns the widget and CSS.                          |
| [Angular](../packages/angular/README.md#load-on-first-interaction)                      | `@defer` loads a standalone wrapper with the widget and its styles.                       |

The native framework examples include loading and error states. Avoid importing
the same renderer or stylesheet eagerly elsewhere in the application. Vue's
factory also forwards imperative controls while the renderer is loading; Nuxt
uses it to preserve the auto-imported component contract. The other frameworks
use their existing loading APIs without an additional library proxy.

### Load the script on the first click

For a plain HTML page, let the visitor's first click load the script and open
the panel. The widget binds to the same button for subsequent clicks. A failed
download lets the visitor try again.

```html
<button type="button" id="ask-docs">Ask Docs AI</button>
<script>
  const button = document.getElementById('ask-docs');
  function loadChat() {
    button.textContent = 'Loading docs…';
    const script = document.createElement('script');
    script.src = 'https://context7.desourcelabs.com/widget.js';
    script.dataset.library = '/owner/repo';
    script.dataset.customTrigger = '#ask-docs';
    script.dataset.defaultOpen = 'true';
    script.onload = () => {
      button.textContent = 'Ask Docs AI';
    };
    script.onerror = () => {
      script.remove();
      button.textContent = 'Retry loading docs';
      button.addEventListener('click', loadChat, { once: true });
    };
    document.head.append(script);
  }
  button.addEventListener('click', loadChat, { once: true });
</script>
```

### Load the TypeScript package on the first click

Use the same button as above. Put this code in a client entry that your
bundler can split. Keep the button mounted so Escape can return focus to it.

```ts
const button = document.querySelector<HTMLButtonElement>('#ask-docs')!;
async function loadChat() {
  button.textContent = 'Loading docs…';
  try {
    const { mountContext7Widget } = await import('@desource/context7-widget');
    mountContext7Widget({ library: '/owner/repo', customTrigger: button, defaultOpen: true });
    button.textContent = 'Ask Docs AI';
  } catch {
    button.textContent = 'Retry loading docs';
    button.addEventListener('click', loadChat, { once: true });
  }
}
button.addEventListener('click', loadChat, { once: true });
```

The comparison inlines the small compiled entry in a `<script type="module">`
after the button and serves the generated chunk alongside the page. In an
app, keep the handler in your existing client entry. Register it after the
button mounts and remove it on unmount if your framework manages the page.

## Styling

Use presets for a starting point, then override public CSS variables:

```css
context7-widget[widget-id='docs'] {
  --c7-accent: #7cffb2;
  --c7-panel-background: #101513;
  --c7-panel-color: #f7f2e8;
  --c7-border-color: rgba(247, 242, 232, 0.18);
  --c7-panel-radius: 8px;
}

context7-widget::part(send-button) {
  min-width: 5rem;
  text-transform: uppercase;
}
```

Do not target internal `.c7-*` classes. They are implementation details. In a
native framework package, apply the same CSS variables to `.context7-widget`;
shadow parts apply only to the core custom element.

Framework `part` attributes remain stable light-DOM selectors and can be
targeted as `[part~='send-button']`; they are not shadow-DOM `::part()` exports.

## Localization, Links, And Chat UX

Every package accepts a partial `labels` object. Only supplied keys replace the
English defaults:

```ts
const labels = {
  send: 'Enviar',
  stop: 'Detener',
  retry: 'Reintentar',
  close: 'Cerrar chat',
  poweredBy: 'Con tecnología de',
  enhancedBy: 'Mejorado por',
  libraryFallback: 'esta biblioteca',
  missingLibrary: 'Falta la configuración de la biblioteca.'
};
```

The shared `Context7WidgetLabels` type is exported by each framework package.
Attribution prefixes, attribution accessibility labels, the initial-message
library fallback, and missing-library guidance use the same dictionary as the
chat controls.

Pass `linkBaseUrl="https://docs.example.com/"` when relative links in generated
Markdown should resolve to your own docs rather than the Context7 library page.
Raw HTML is escaped and only safe HTTP(S)/relative links are emitted.

The composer supports code paste and multiline questions: Enter sends and
Shift+Enter adds a newline. Streaming moves keyboard focus to Stop without
disabling the composer. Completed answers and code blocks are copyable, failed
requests are retryable, centered dialogs isolate the background, and mobile
safe-area/overscroll behavior is built in.

Keyboard events (`keydown`, `keyup`, and `keypress`) from the chat panel stop
propagating at the widget's keyboard handler, so typing and Escape do not also
activate host-page shortcuts registered above that handler. Framework root
keyboard callbacks still run. Events from launchers, external triggers, and
consumer content outside the panel keep their normal propagation. Capture-phase
listeners are unaffected, and typing defaults are not cancelled by isolation.

## Analytics

These DOM listeners apply to the core custom element. For native framework
widgets, use the corresponding callbacks, emits, or outputs shown above.

```js
document.addEventListener('c7:question', (event) => {
  analytics.track('Docs question', {
    library: event.detail.library,
    question: event.detail.question,
    widgetId: event.detail.widgetId
  });
});

document.addEventListener('c7:answer-complete', (event) => {
  analytics.track('Docs answer complete', {
    answerLength: event.detail.answer.length,
    library: event.detail.library,
    widgetId: event.detail.widgetId
  });
});
```

## CSP

For the hosted script and default Context7 backend:

```http
Content-Security-Policy:
  script-src 'self' https://context7.desourcelabs.com;
  connect-src 'self' https://context7.com;
  img-src 'self' data:;
```

If you host `widget.js` elsewhere, add that script origin. Keep
`https://context7.com` in `connect-src` because chat requests use the Context7
backend. The embedded DeSource Labs mark uses a data URL, hence `img-src data:`.

Modern browsers use a shared constructable stylesheet. Browsers that need the
inline `<style>` fallback also require a `style-src` policy that permits that
fallback. Do not copy this abbreviated example blindly into an existing policy:
merge these sources into your application’s nonce/hash-based policy and verify
the resulting page in every supported browser.
