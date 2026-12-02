export type LazyLoadingFramework = 'vue' | 'nuxt' | 'react' | 'svelte' | 'angular';

export interface LazyLoadingExample {
  id: LazyLoadingFramework;
  label: string;
  approach: string;
  description: string;
  notes: string[];
  docsHref: string;
  exampleHref?: string;
  snippets: { filename: string; code: string }[];
}

export const lazyLoadingExamples: LazyLoadingExample[] = [
  {
    id: 'vue',
    label: 'Vue',
    approach: 'Use the lazy component factory',
    description:
      'The separate /lazy entry binds your help button after mount. Its first activation loads the component and stylesheet together, then opens the conversation.',
    notes: [
      'The factory preserves component props, events, slots, and controls. It retains the mounted widget when chat closes.',
      'Keep regular component, plugin, composable, and stylesheet imports out of eager application modules. Built-in or slotted launchers load after mount; use an external button to wait for interaction.',
      'Load failures emit error. Another activation retries the loader; a browser-cached download failure may require a page reload.'
    ],
    docsHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/vue#deferred-loading',
    snippets: [
      {
        filename: 'DocsHelp.vue',
        code: `<script setup lang="ts">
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
  <LazyContext7Widget custom-trigger="#docs-chat" library="/owner/repo" />
</template>`
      }
    ]
  },
  {
    id: 'nuxt',
    label: 'Nuxt',
    approach: 'Enable the module’s lazy option',
    description:
      'The module uses the Vue lazy factory and handles component registration, stylesheet loading, and asset prefetching. Your external button loads and opens chat on its first activation.',
    notes: [
      'Keep the default css: true setting to load styles with the widget. With css: false, your application must provide the stylesheet.',
      'Built-in and slotted launchers load after mount. Programmatic mounting through useContext7Widget remains eager; the external-trigger component can be used on its own.',
      'The widget stays mounted after closing. Load failures emit error; another activation retries the loader, though cached download failures may require a page reload.'
    ],
    docsHref:
      'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/nuxt#defer-loading-until-an-external-trigger-is-activated',
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/nuxt/tests/fixtures/lazy',
    snippets: [
      {
        filename: 'nuxt.config.ts',
        code: `export default defineNuxtConfig({
  modules: ['@desource/context7-widget-nuxt'],
  context7Widget: {
    lazy: true,
    defaults: { library: '/owner/repo' }
  }
});`
      },
      {
        filename: 'DocsHelp.vue',
        code: `<template>
  <button id="docs-chat" type="button">Ask docs</button>
  <Context7Widget custom-trigger="#docs-chat" />
</template>`
      }
    ]
  },
  {
    id: 'react',
    label: 'React',
    approach: 'Load a wrapper with lazy and Suspense',
    description:
      'Place the widget and stylesheet in a separate module. Render its lazy component after the help button is activated, with Suspense showing the loading state.',
    notes: [
      'defaultOpen opens chat after the first download. Later clicks use the widget’s external-trigger binding. Leave activated true after closing to preserve the conversation.',
      'Keep the widget and stylesheet imports inside the deferred module so they stay out of the initial page load.',
      'Place an error boundary around Suspense to handle failed downloads. React caches rejected lazy imports; the runnable example offers a page reload for recovery.'
    ],
    docsHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/react#load-on-first-interaction',
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/blob/main/packages/react/demo/lazy/main.tsx',
    snippets: [
      {
        filename: 'DeferredWidget.tsx',
        code: `import { Context7Widget } from '@desource/context7-widget-react/component';
import '@desource/context7-widget-react/styles.css';

export default function DeferredWidget() {
  return <Context7Widget library="/owner/repo" customTrigger="#docs-chat" defaultOpen />;
}`
      },
      {
        filename: 'DocsHelp.tsx',
        code: `import { lazy, Suspense, useState } from 'react';

const DeferredWidget = lazy(() => import('./DeferredWidget'));

export function DocsHelp() {
  const [activated, setActivated] = useState(false);

  return (
    <>
      <button id="docs-chat" type="button" onClick={() => setActivated(true)}>
        Ask docs
      </button>
      {activated && (
        <Suspense fallback={<p role="status">Loading docs…</p>}>
          <DeferredWidget />
        </Suspense>
      )}
    </>
  );
}`
      }
    ]
  },
  {
    id: 'svelte',
    label: 'Svelte',
    approach: 'Import the wrapper in an await block',
    description:
      'Use a dynamic import inside an activated branch. Svelte’s await block shows loading and error states while the wrapper brings in the widget and stylesheet.',
    notes: [
      'defaultOpen opens chat after the download. Later clicks use the widget’s external-trigger binding. Leave activated true after closing to preserve the conversation.',
      'Keep the widget and stylesheet imports inside the deferred module. Importing either from an eager application module defeats that part of the split.',
      'The error state offers a page reload because browsers may cache failed imports.'
    ],
    docsHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/svelte#load-on-first-interaction',
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/blob/main/packages/svelte/demo/lazy/App.svelte',
    snippets: [
      {
        filename: 'DeferredWidget.svelte',
        code: `<script lang="ts">
  import { Context7Widget } from '@desource/context7-widget-svelte';
  import '@desource/context7-widget-svelte/styles.css';
</script>

<Context7Widget library="/owner/repo" customTrigger="#docs-chat" defaultOpen />`
      },
      {
        filename: 'DocsHelp.svelte',
        code: `<script lang="ts">
  let activated = $state(false);
</script>

<button id="docs-chat" type="button" onclick={() => (activated = true)}>Ask docs</button>

{#if activated}
  {#await import('./DeferredWidget.svelte')}
    <p role="status">Loading docs…</p>
  {:then { default: DeferredWidget }}
    <DeferredWidget />
  {:catch}
    <p role="alert">Docs could not load. <button onclick={() => location.reload()}>Reload page</button></p>
  {/await}
{/if}`
      }
    ]
  },
  {
    id: 'angular',
    label: 'Angular',
    approach: 'Defer a standalone wrapper',
    description:
      'Use an @defer block to load a standalone wrapper after the help button is activated. Keep the stylesheet in that wrapper so Angular defers it with the component.',
    notes: [
      'defaultOpen opens chat after the download. The defer block retains the mounted widget after closing, and later clicks use its external-trigger binding.',
      'Keep the wrapper out of viewChild queries and other eager references. Remove the widget stylesheet from application-wide styles.',
      'ViewEncapsulation.None lets the wrapper’s stylesheet reach the widget. The error state offers a page reload for cached download failures.'
    ],
    docsHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/angular#load-on-first-interaction',
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/blob/main/packages/angular/demo/lazy/lazy-app.ts',
    snippets: [
      {
        filename: 'deferred-widget.ts',
        code: `import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { Context7Widget } from '@desource/context7-widget-angular';

@Component({
  selector: 'app-deferred-widget',
  imports: [Context7Widget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: \`
    @import '@desource/context7-widget-angular/styles.css';
  \`,
  template: \`<context7-widget library="/owner/repo" customTrigger="#docs-chat" [defaultOpen]="true" />\`
})
export class DeferredWidget {}`
      },
      {
        filename: 'docs-help.ts',
        code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DeferredWidget } from './deferred-widget';

@Component({
  selector: 'app-docs-help',
  imports: [DeferredWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <button id="docs-chat" type="button" (click)="activated.set(true)">Ask docs</button>
    @defer (when activated()) {
      <app-deferred-widget />
    } @loading {
      <p role="status">Loading docs…</p>
    } @error {
      <p role="alert">Docs could not load. <button (click)="reload()">Reload page</button></p>
    }
  \`
})
export class DocsHelp {
  readonly activated = signal(false);

  reload(): void {
    location.reload();
  }
}`
      }
    ]
  }
];
