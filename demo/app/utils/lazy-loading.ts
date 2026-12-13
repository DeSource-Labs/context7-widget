import { lazyLoadingSnippets } from '#build/lazy-loading-snippets';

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

const exampleDetails: Record<LazyLoadingFramework, Omit<LazyLoadingExample, 'id' | 'snippets'>> = {
  vue: {
    label: 'Vue',
    approach: 'Use the lazy component factory',
    description:
      'The separate /lazy entry binds your help button after mount. Its first activation loads the component and stylesheet together, then opens the conversation.',
    notes: [
      'The factory preserves component props, events, slots, and controls. It retains the mounted widget when chat closes.',
      'Keep regular component, plugin, composable, and stylesheet imports out of eager application modules. Built-in or slotted launchers load after mount; use an external button to wait for interaction.',
      'Load failures emit error. Another activation retries the loader; a browser-cached download failure may require a page reload.'
    ],
    docsHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/vue#deferred-loading'
  },
  nuxt: {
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
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/nuxt/tests/fixtures/lazy'
  },
  react: {
    label: 'React',
    approach: 'Load a wrapper with lazy and Suspense',
    description:
      'Keep Suspense mounted and load the widget and stylesheet together when the reader presses Help. The transition shows a loading message until chat is ready.',
    notes: [
      'defaultOpen opens chat after the first download. Later clicks use the widget’s external-trigger binding. Leave activated true after closing to preserve the conversation.',
      'Keep the widget and stylesheet imports inside the deferred module so they stay out of the initial page load.',
      'Place an error boundary around Suspense to handle failed downloads. React caches rejected lazy imports, so the runnable example offers a page reload for recovery.'
    ],
    docsHref: 'https://github.com/DeSource-Labs/context7-widget/tree/main/packages/react#load-on-first-interaction',
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/blob/main/packages/react/demo/lazy/main.tsx'
  },
  svelte: {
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
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/blob/main/packages/svelte/demo/lazy/App.svelte'
  },
  angular: {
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
    exampleHref: 'https://github.com/DeSource-Labs/context7-widget/blob/main/packages/angular/demo/lazy/lazy-app.ts'
  }
};

export const lazyLoadingExamples: LazyLoadingExample[] = Object.entries(exampleDetails).map(([framework, details]) => {
  const id = framework as LazyLoadingFramework;
  return { id, ...details, snippets: lazyLoadingSnippets[id] };
});
