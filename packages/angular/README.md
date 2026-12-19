# @desource/context7-widget-angular

[![Angular](https://img.shields.io/npm/v/@desource/context7-widget-angular?color=blue&logo=angular&logoColor=white)](https://www.npmjs.com/package/@desource/context7-widget-angular)
[![Coverage](https://codecov.io/gh/DeSource-Labs/context7-widget/branch/main/graph/badge.svg)](https://codecov.io/gh/DeSource-Labs/context7-widget)
[![SonarCloud](https://sonarcloud.io/api/project_badges/measure?project=DeSource-Labs_context7-widget&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=DeSource-Labs_context7-widget)
[![Ask Context7](https://img.shields.io/badge/Ask%20Context7-059669.svg?logo=data:image/svg%2bxml;base64,PHN2ZyB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIHZpZXdCb3g9IjAgMCAyOCAyOCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTI0IDBINEMxLjc5MDg2IDAgMCAxLjc5MDg2IDAgNFYyNEMwIDI2LjIwOTEgMS43OTA4NiAyOCA0IDI4SDI0QzI2LjIwOTEgMjggMjggMjYuMjA5MSAyOCAyNFY0QzI4IDEuNzkwODYgMjYuMjA5MSAwIDI0IDBaIiBmaWxsPSIjRjdGMkU4IiBmaWxsLW9wYWNpdHk9IjAuNjUiLz4KPHBhdGggZD0iTTEwLjYgMTUuMjk5MkMxMC42IDE3LjQ5OTIgOS43MDAwNSAxOS4zOTkyIDguMjAwMDUgMjEuMDk5MkgxMS42VjIyLjc5OTJINi4zMDAwNVYyMS4xOTkyQzguMDAwMDUgMTkuMzk5MiA4LjYwMDA1IDE3Ljg5OTIgOC42MDAwNSAxNS4yOTkySDEwLjZaTTE3LjQgMTUuMjk5MkMxNy40IDE3LjQ5OTIgMTguMyAxOS4zOTkyIDE5LjggMjEuMDk5MkgxNi40VjIyLjc5OTJIMjEuN1YyMS4xOTkyQzIwIDE5LjM5OTIgMTkuNCAxNy44OTkyIDE5LjQgMTUuMjk5MkgxNy40Wk0xMC42IDEyLjY5OTJDMTAuNiAxMC40OTkyIDkuNzAwMDUgOC41OTkyMiA4LjIwMDA1IDYuODk5MjJIMTEuNlY1LjE5OTIySDYuMzAwMDVWNi43OTkyMkM4LjAwMDA1IDguNTk5MjIgOC42MDAwNSAxMC4wOTkyIDguNjAwMDUgMTIuNjk5MkgxMC42Wk0xNy40IDEyLjY5OTJDMTcuNCAxMC40OTkyIDE4LjMgOC41OTkyMiAxOS44IDYuODk5MjJIMTYuNFY1LjE5OTIySDIxLjdWNi43OTkyMkMyMCA4LjU5OTIyIDE5LjQgMTAuMDk5MiAxOS40IDEyLjY5OTJIMTcuNFoiIGZpbGw9ImJsYWNrIi8+Cjwvc3ZnPgo=)](https://context7.com/desource-labs/context7-widget)
[![Ask DeepWiki](https://img.shields.io/badge/Ask%20DeepWiki-1c398e.svg?logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0iI2NiY2JjYiIgYXJpYS1oaWRkZW49InRydWUiPjxwYXRoIGQ9Ik0xOC42IDIwLjFxMS0uNiAyLjItLjZoLjNhNCA0IDAgMCAxIDIgLjdoLjJ2LjFsMSAxaC4xdi4yaC4xbC4xLjF2LjFxLjcgMSAuNyAyLjN0LS42IDIuMnYuMWwtLjIuMkE0IDQgMCAwIDEgMjMgMjhoLS4ydi4xbC0xLjQuNGgtLjVxLTEuMyAwLTIuMy0uNWwtNC4xLTIuNC04LjMgNC44djkuNWw4LjMgNC44IDguMi00LjhWMzVxMC0xLjIuNi0yLjJ2LS4xbC4yLS4yYTQgNCAwIDAgMSAxLjctMS41bDEuMy0uNGguNnExLjMgMCAyLjMuNmw0LjIgMi4zIDguMi00Ljd2LTkuNmwtOC4yLTQuNy00LjIgMi4zcS0xIC42LTIuMi42aC0uM2E0IDQgMCAwIDEtMi0uNmwtLjItLjEtMS0xaC0uMXYtLjJoLS4xbC0uMS0uMnYtLjFxLS43LTEtLjctMi4yVjguMmwtOC4yLTQuNy04LjMgNC43djkuNWw4LjIgNC44eiIvPjwvc3ZnPg==)](https://deepwiki.com/DeSource-Labs/context7-widget)
[![License](https://img.shields.io/badge/license-MIT-blue)](https://github.com/DeSource-Labs/context7-widget/blob/main/LICENSE)

Bring Context7 documentation answers into your Angular app with a widget that
matches its design. Customize fonts, colors, layout, and trigger content through
a native standalone component.

## Why Use This Widget?

Context7 provides its docs widget and hosted AI answers for free. This project
adds a free, customizable interface around that service.

You should be able to add docs chat without settling for a generic panel on a
carefully designed site. This package expands the official Context7 widget’s
visual controls and adds multiline input, answer and code copying, Stop, Retry,
and scrolling that respects the reader’s position.

Existing Context7 users can [replace the script URL](https://github.com/DeSource-Labs/context7-widget#existing-context7-widget-user)
or adopt this component with the same library and domain settings. New users can
put documentation answers into product pages and onboarding, helping visitors
understand the library and try their first integration.

The component uses `OnPush`, signal inputs, and typed outputs. Configure app
defaults with `provideContext7Widget` and use the injectable service for
programmatic controls. The shared core kit handles conversation state,
transport, Markdown, and layout.

## Before You Start

Use a library you have claimed on Context7. In its **Admin → Chat** settings,
enable the widget, add your site's domain to the allowed domains, and save.
Replace `/owner/repo` in the examples with that library's id. A library being
indexed alone does not enable chat on your site.
See [Context7's widget setup](https://context7.com/docs/howto/chat-widget).

## Install

```bash
npm install @desource/context7-widget-angular
```

Import the stylesheet once in the application build:

```css
@import '@desource/context7-widget-angular/styles.css';
```

Angular 19, 20, 21, and 22 are supported.

## Component

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Context7Widget, type Context7WidgetQuestionEventDetail } from '@desource/context7-widget-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Context7Widget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <context7-widget
      library="/owner/repo"
      position="anchor"
      preset="glass"
      theme="auto"
      (question)="trackQuestion($event)"
    />
  `
})
export class App {
  trackQuestion(detail: Context7WidgetQuestionEventDetail): void {
    console.log(detail.library, detail.question);
  }
}
```

The component exposes `open`, `close`, `toggle`, `send`, `cancel`, `retry`,
`reset`, `isOpen`, `isBusy`, `getMessages`, and `subscribe` through a
`viewChild(Context7Widget)` reference.

## Application defaults

`provideContext7Widget` supplies defaults without creating another widget:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideContext7Widget } from '@desource/context7-widget-angular';
import { App } from './app';

bootstrapApplication(App, {
  providers: [
    provideContext7Widget({
      launcherLabel: 'Ask docs',
      preset: 'glass',
      theme: 'auto'
    })
  ]
});
```

Explicit component inputs override provided defaults.

## Injectable controls

`Context7WidgetService` resolves declarative widgets by `widgetId` and exposes
reactive `widget`, `widgetId`, `isOpen`, `isBusy`, and `messages` signals.

```ts
import { Component, inject } from '@angular/core';
import { Context7WidgetService } from '@desource/context7-widget-angular';

@Component({
  selector: 'docs-actions',
  standalone: true,
  template: `<button type="button" (click)="ask()">Explain setup</button>`
})
export class DocsActions {
  readonly docs = inject(Context7WidgetService);

  async ask(): Promise<void> {
    this.docs.select('docs');
    this.docs.open();
    await this.docs.send('How do I configure the widget?');
  }
}
```

The service can own a dynamically mounted Angular component:

```ts
const widget = docs.mount({
  library: '/owner/repo',
  position: 'center',
  preset: 'terminal',
  target: '#widget-root',
  widgetId: 'docs'
});

await widget.send('Show the installation steps.');
docs.unmount('docs');
```

Calling `mount` again with the same `widgetId` updates and relocates the owned
component. `unmount` never removes a component declared in a template.
Programmatic mounting requires a browser document.

## Examples

### Controlled visibility

Use Angular two-way binding when the parent owns visibility:

```ts
import { Component, signal } from '@angular/core';
import { Context7Widget } from '@desource/context7-widget-angular';

@Component({
  selector: 'docs-shell',
  standalone: true,
  imports: [Context7Widget],
  template: `
    <button type="button" (click)="docsOpen.set(true)">Open docs</button>
    <context7-widget [(open)]="docsOpen" library="/owner/repo" position="center" [backdrop]="true" />
  `
})
export class DocsShell {
  readonly docsOpen = signal(false);
}
```

Omit `open` to initialize internal visibility from `defaultOpen`.

### Managed trigger content

Import `Context7WidgetTrigger` when projecting a product-specific trigger:

```ts
import { Component } from '@angular/core';
import { Context7Widget, Context7WidgetTrigger } from '@desource/context7-widget-angular';

@Component({
  standalone: true,
  imports: [Context7Widget, Context7WidgetTrigger],
  template: `
    <context7-widget library="/owner/repo" [customTrigger]="true">
      <span context7WidgetTrigger>Ask product docs</span>
    </context7-widget>
  `
})
export class ProductDocs {}
```

### External trigger

```html
<button id="docs-help" type="button">Ask docs</button>
<context7-widget library="/owner/repo" customTrigger="docs-help" />
```

An id may include or omit `#`. Full CSS selectors, direct `Element` values,
and `ElementRef<Element>` values are also supported. Missing selectors leave
the built-in launcher visible and bind when the target enters the document.
The package restores authored trigger ARIA attributes when a trigger changes or
the widget is destroyed.

## Load on first interaction

Use Angular's [@defer block](https://angular.dev/guide/templates/defer) to load a
standalone wrapper after someone activates your help button. Keep the widget
stylesheet in that wrapper so Angular defers it with the component.

```ts
// deferred-widget.ts
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { Context7Widget } from '@desource/context7-widget-angular';

@Component({
  selector: 'app-deferred-widget',
  imports: [Context7Widget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import '@desource/context7-widget-angular/styles.css';
  `,
  template: `<context7-widget library="/owner/repo" customTrigger="#docs-help" [defaultOpen]="true" />`
})
export class DeferredWidget {}
```

```ts
// docs-help.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DeferredWidget } from './deferred-widget';

@Component({
  selector: 'app-docs-help',
  imports: [DeferredWidget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button id="docs-help" type="button" (click)="activated.set(true)">Ask docs</button>
    @defer (when activated()) {
      <app-deferred-widget />
    } @loading {
      <p role="status">Loading docs…</p>
    } @error {
      <p role="alert">Docs could not load. <button (click)="reload()">Reload page</button></p>
    }
  `
})
export class DocsHelp {
  readonly activated = signal(false);

  reload(): void {
    location.reload();
  }
}
```

`defaultOpen` opens the widget after the first download; later clicks use its
external-trigger binding. `@defer` retains the mounted component when the dialog
closes, preserving conversation state. Keep the wrapper out of `viewChild`
queries and other eager references, and remove the widget stylesheet from
application-wide styles. First use pays the download cost; subsequent opens
reuse the mounted instance. A page reload recovers from failed imports that the
browser may cache.

The [runnable example](demo/lazy/lazy-app.ts) and its
[deferred wrapper](demo/lazy/deferred-widget.ts) are checked against production
bundles for deferred renderer/styles, keyboard activation, and reopening.

## Customization

The component renders native Angular DOM under `.context7-widget`; it does not
wrap the core custom element. Override shared CSS variables or public parts:

```css
.context7-widget[widget-id='docs'] {
  --c7-accent: #7cffb2;
  --c7-panel-background: #101513;
  --c7-panel-color: #f7f2e8;
  --c7-border-color: rgba(247, 242, 232, 0.18);
  --c7-panel-radius: 8px;
}

.context7-widget [part~='send-button'] {
  min-width: 5rem;
  text-transform: uppercase;
}

.context7-widget-trigger {
  --c7-trigger-background: #111827;
  --c7-trigger-color: #f8fafc;
  --c7-trigger-focus: rgba(124, 255, 178, 0.42);
  --c7-trigger-radius: 8px;
  --c7-trigger-shadow: none;
}
```

See the [CSS variables](https://context7.desourcelabs.com/docs/css) and
[shadow parts](https://context7.desourcelabs.com/docs/parts) guides.

## Inputs and outputs

The component accepts `library`, `theme`, `preset`, `position`, `color`,
`customTrigger`, `backdrop`, `closeOnOutsideClick`, `defaultOpen`,
`expandable`, `headerIcon`, `initialMessage`, `labels`, `launcherLabel`,
`launcherVariant`, `linkBaseUrl`, `messageStyle`, `panelHeight`, `panelWidth`,
`placeholder`, `suggestions`, `title`, `widgetId`, and controlled `open`.

Use `position="inline"` to place the panel in a page. It opens by default
without moving focus. Selecting a suggested question fills the input so
the visitor can edit it before sending.

```html
<context7-widget
  library="/owner/repo"
  position="inline"
  preset="glass"
  headerIcon="/logo.svg"
  [expandable]="true"
  [suggestions]="['How do I install it?', 'Where is the API reference?']"
/>
```

Omit `headerIcon` to show the title alone. Pass `[headerIcon]="false"` to
override an app-wide icon. Set `initialMessage=""` to hide the greeting or
`messageStyle="bubbles"` to give assistant replies a background. On larger
screens, `expandable` lets readers enlarge the panel and press Escape to
restore it without losing their draft.

Outputs are `ready`, `opened`, `closed`, `cancelled`, `question`, `firstToken`,
`answer`, `answerComplete`, `toolCall`, `toolResult`, `error`, and `openChange`.
Each lifecycle or conversation output receives the same typed event detail used
by the core package. `openChange` receives the requested boolean state.

Use `labels` for partial localization of visible and assistive strings. Relative
Markdown links resolve against the Context7 library page unless `linkBaseUrl`
sets a documentation origin.

While a response streams, the send arrow becomes a stop button.
Enter sends, Shift+Enter inserts a newline, completed answers and fenced code
blocks expose copy actions, and transport failures expose retry. Reader-aware
autoscroll stops when someone moves up the conversation and resumes at the
bottom. Centered widgets trap focus, isolate outside content, and lock document
scrolling.

Duplicate `widgetId` registrations form a stack. Injectable controls resolve
the newest widget, then restore the previous registration after the newest one
is destroyed. A default lookup falls back to the first available widget when no
widget uses the `default` id.

## SSR and packaging

The ESM entry and declarations are safe to import during SSR. Declarative SSR
does not access browser globals; browser-only listeners, modal state, focus,
and trigger binding start after view initialization. `Context7WidgetService.mount`
and `unmount` are client-side ownership APIs.

The package uses `@angular/build:library` to produce a partial-compiled Angular
Package Format build. Compatibility tests compile, link, and render the packed
package with Angular 19, 20, 21, and 22.

Angular and `@desource/context7-widget/kit` remain external dependencies, so
applications can deduplicate Angular and tree-shake unused kit modules. Styles
ship separately at `@desource/context7-widget-angular/styles.css`.

## Data flow and privacy

The browser posts the configured library id and current conversation messages
directly to `https://context7.com/api/v2/widget/chat`. DeSource Labs does not
proxy chat content. The package adds no analytics, cookies, or persistent
browser storage. Emitted event details expose questions and answers to the host
application, so logging or persistence added by the application becomes part of
its data flow. Do not send secrets or sensitive personal data.

## Related packages

- [`@desource/context7-widget`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/core) provides the browser custom element, drop-in script, TypeScript helpers, and shared headless engine.
- [`@desource/context7-widget-vue`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/vue) provides a native Vue 3 component, composable, plugin defaults, and custom trigger slots.
- [`@desource/context7-widget-nuxt`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/nuxt) adds auto-imports, automatic styles, and app-wide defaults for Nuxt 3 and 4.
- [`@desource/context7-widget-react`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/react) provides a native React component, controlled open state, a programmatic hook, and custom triggers.
- [`@desource/context7-widget-svelte`](https://github.com/DeSource-Labs/context7-widget/tree/main/packages/svelte) provides a native Svelte 5 component, bindable open state, trigger snippets, and a reactive controller.
