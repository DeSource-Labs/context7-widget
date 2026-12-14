# @desource/context7-widget-nuxt

## 0.6.0

### Minor Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Keeps corner panels within the available viewport on desktop and displays them as full-width bottom sheets on mobile.
  - Fixes the question field changing height on the first keystroke. Multiline drafts grow to fit their content up to 84px before scrolling, with the single-line height restored after clearing or sending.
  - Preserves line breaks and whitespace in submitted questions across all integrations.
  - Consolidates input resizing in the shared `resizeContext7Input` helper, exported through the core `/kit` entry point.
  - Reduces bundle sizes by simplifying shared syntax highlighting, consolidating stylesheet rules, and optimizing the inline logo.
  - Excludes `devDependencies` and `scripts` from published npm package manifests.
  - Updates framework and build dependencies, including Angular 22.3.3, Svelte 5.60.2, Vue 3.5.47, Vite 8.4.2, and Sass 1.109.0.

- Core Upgrades:
  - Adds support for the official Context7 script’s `data-width` and `data-height` attributes, preserving existing panel dimensions when replacing the script URL. Explicit `data-panel-width` and `data-panel-height` values take precedence.
  - Fixes inline Markdown code rendering on pages without a UTF-8 charset.
  - Restores focus to the custom element’s built-in launcher after Escape.
  - Reduces layout calculations and unnecessary DOM updates when mounting the custom element and rendering streamed answers.
  - Reduces the gzipped `widget.js` bundle from 22.23 KiB to 20.83 KiB by sharing attribute mappings between the script loader, custom element, and HTML helpers, simplifying event handling, and minifying private member names.
  - Documents first-click loading for the hosted script and TypeScript package, including recovery from failed downloads.

- Angular Upgrades:
  - Reuses shared widget option keys, avoids redundant external trigger checks and message copies, and simplifies streamed answer updates.

- Nuxt Upgrades:
  - Uses Nuxt’s generated `#imports` in the widget defaults plugin so unused routing and data-fetching code can stay out of the initial bundle.

- React Upgrades:
  - Updates the deferred-loading documentation and example to keep `Suspense` mounted and use `useTransition` for loading feedback, allowing chat to open as soon as the deferred module is ready.

### Patch Changes

- Updated dependencies []:
  - @desource/context7-widget@0.6.0
  - @desource/context7-widget-vue@0.6.0

## 0.5.0

### Minor Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Adds `createLazyContext7Widget` through Vue’s `/lazy` entry and Nuxt’s opt-in `lazy` option for external-trigger widgets. Binds the existing button after mount and loads the conversation renderer on first activation, with stylesheet loading deferred through the supplied loader or Nuxt integration.
  - Preserves eager defaults, controlled visibility, imperative controls, trigger replacement, and error handling. Keeps widgets mounted after closing so reopening retains conversation history and drafts.
  - Adds Vue’s lightweight `/runtime` entry for sharing defaults and controllers without importing the renderer. Keeps component lifecycle behavior in Vue and Nuxt integration focused on registration, styles, and prefetch configuration.
  - Documents and tests native deferred-loading integrations using React `lazy` and `Suspense`, Svelte await blocks, and Angular `@defer`, including loading states and recovery from failed downloads.
  - Keeps the core `/kit` entry as a re-export surface, separating Markdown caching, option helpers, registry helpers, and trigger normalization into internal modules. Preserves public exports while allowing lightweight consumers to exclude rendering and transport code.
  - Suppresses Nuxt prefetch hints for the deferred renderer and stylesheet. Adds production consumer coverage for Nuxt 3 and 4 and bundle checks for renderer-free entry points.

### Patch Changes

- Updated dependencies []:
  - @desource/context7-widget@0.5.0
  - @desource/context7-widget-vue@0.5.0

## 0.4.0

### Minor Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Extends Angular support to versions 19, 20, 21, and 22, with matching peer dependencies and integration documentation.
  - Migrates the Angular package to `@angular/build:library` and publishes the generated Angular Package Format output from `dist`. Removes `ng-packagr` and the custom post-build cleanup script while preserving public imports and the separate stylesheet.
  - Updates framework, build, linting, testing, release, and demo dependencies, including pnpm 12.25.1.

### Patch Changes

- Updated dependencies []:
  - @desource/context7-widget@0.4.0
  - @desource/context7-widget-vue@0.4.0

## 0.3.0

### Minor Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Fixes close icon visibility across all integrations with an explicit 20px SVG size, prevents the button and icon from shrinking, and matches the header title color in default and hover states.
  - Updates framework, build, linting, testing, and demo dependencies, including pnpm 12.21.0.

### Patch Changes

- Updated dependencies []:
  - @desource/context7-widget@0.3.0
  - @desource/context7-widget-vue@0.3.0

## 0.2.3

### Patch Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Updates framework, build, linting, testing, and release dependencies, including pnpm 12.16.1.
  - Consolidates Vue and Svelte imperative controls in the shared core helper `createContext7WidgetControls`, preserving controller resolution, state synchronization, return values, and error propagation.
  - Shares event callback types between React and Svelte through `Context7WidgetCallbacks`. Exports the shared controls helper and callback types from the core `/kit` entry point.
  - Adds regression coverage for controller replacement, unmounted controls, asynchronous send and retry operations, error propagation, and message fallbacks.
  - Consolidates React, Vue, and Svelte test configuration and reusable test helpers, preserving coverage thresholds and existing assertions.
  - Fixes Firefox end-to-end test startup by isolating browser application data in temporary directories for each worker and cleaning them up afterward.
  - Fixes Svelte SSR test failures caused by inherited `FORCE_COLOR` conflicting with `NO_COLOR`.

- Updated dependencies []:
  - @desource/context7-widget@0.2.3
  - @desource/context7-widget-vue@0.2.3

## 0.2.2

### Patch Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Updates framework, build, linting, and testing dependencies, including pnpm 12.10.1, while preserving compatibility, security, and release-age restrictions.
  - Updates CI dependencies.
  - Removes npm tarball checks from `size:check`, preventing documentation changes from affecting bundle-size validation. Preserves all bundle-size, tree-shaking, stylesheet, declaration-boundary, and SSR checks with unchanged limits.
  - Adds Svelte regression coverage for controlling the default registered widget without an explicit ID, including opening, closing, avoiding duplicate widgets, and preserving the component when its linked controller unmounts.
  - Adds Context7 and DeepWiki badges with service links and logos to the root and package READMEs.
  - Updates contributor setup instructions for the new pnpm version and clarifies that dependency releases must satisfy the minimum release-age window.

- Updated dependencies []:
  - @desource/context7-widget@0.2.2
  - @desource/context7-widget-vue@0.2.2

## 0.2.1

### Patch Changes

- Core | Angular | Nuxt | React | Svelte | Vue Upgrades:
  - Updates package build, linting, testing, and release dependencies, including pnpm, while preserving framework compatibility and release-age constraints.
  - Fixes React and Vue declaration builds under TypeScript 6 by explicitly including shared core sources in the TypeScript root directory.
  - Aligns the Nuxt test utilities with the workspace Vitest version through a direct development dependency. Keeps Nuxt on TypeScript 5.9.3 to satisfy its module builder.
  - Updates brace-expansion to 5.0.12 and serialize-javascript to 7.1.2 to resolve production dependency audit findings.
  - Updates GitHub Actions for pnpm setup and Codecov, retaining commit-SHA pins. All workflows now read the pnpm version from the root package manifest.
  - Updates contributor setup instructions and documents the TypeScript and Nuxt test dependency constraints.

- Updated dependencies []:
  - @desource/context7-widget@0.2.1
  - @desource/context7-widget-vue@0.2.1

## 0.2.0

### Minor Changes

- Core/Angular/Nuxt/React/Svelte/Vue Upgrades:
  - Prevents chat keystrokes from triggering host-page shortcuts across the hosted `widget.js`, custom element, and React, Vue, Svelte, Angular, and Nuxt integrations:
    - Stops `keydown`, `keyup`, and `keypress` events from the chat panel from bubbling to host-page listeners above the widget's keyboard handler.
    - Preserves typing, Shift+Enter for newlines, Enter to send, Escape to close, and focus restoration. Framework root keyboard callbacks still run.
    - Keeps normal keyboard propagation for launchers, external triggers, and consumer content outside the panel. Capture-phase listeners remain unaffected.

### Patch Changes

- Updated dependencies []:
  - @desource/context7-widget@0.2.0
  - @desource/context7-widget-vue@0.2.0

## 0.1.0

### Minor Changes

- Initial release of Context7 Widget, an upgrade to the official Context7 docs widget that brings your site's design into the chat:
  - Adds a hosted `widget.js`, a `context7-widget` custom element, and typed TypeScript helpers. Existing Context7 widget users can replace the script URL and keep their library and allowed-domain settings.
  - Provides native Vue 3, React, Svelte 5, and Angular components with controlled visibility, custom trigger content, and programmatic controls. The Nuxt 3/4 module adds auto-imports, automatic styles, and app-wide defaults, with SSR-safe integration.
  - Matches your site's fonts, colors, spacing, and panel shape through CSS variables and public styling parts. Includes six presets (`default`, `minimal`, `glass`, `neo`, `terminal`, and `brutalist`) and light, dark, or system themes.
  - Opens chat in any corner, in a centered dialog, or beside a trigger. Supports your existing help button, framework-managed triggers, `icon`, `pill`, or `badge` launchers, adjustable panel dimensions, and configurable backdrop and outside-click behavior.
  - Supports multiline questions, streamed answers, Stop and Retry controls, and partial answers that survive cancellation. New output follows the reader only while they stay near the bottom, so scrolling up to read does not pull them back down.
  - Renders safe Markdown with headings, tables, nested lists, tasks, links, and highlighted code blocks. Answers and code have copy actions, and documentation links can use a custom base URL.
  - Makes titles, greetings, placeholders, and launcher text configurable, with localization for interface labels, error text, assistive text, and attribution.
  - Supports keyboard navigation, Escape to close, focus containment and restoration, background isolation for modal dialogs, reduced motion, and mobile safe areas.
  - Exposes typed events for questions, answers, tool calls, errors, and lifecycle changes, alongside controls to open, close, send, cancel, retry, reset, and read conversation history. Supports multiple independent widgets and runtime option updates.
  - Shares conversation, streaming, Markdown, and styles across packages, with tree-shakable imports, a headless API for custom interfaces, and separate framework stylesheets. Streaming updates are batched per animation frame, with Markdown formatting applied when a response finishes.
  - Uses Context7's widget backend for documentation search and AI answers. Chat requests go directly from the browser to Context7; the widget adds no analytics, cookies, or persistent browser storage.
  - Includes live examples, a widget builder that generates integration code, and guides for setup, migration, and styling.

### Patch Changes

- Updated dependencies:
  - @desource/context7-widget@0.1.0
  - @desource/context7-widget-vue@0.1.0
