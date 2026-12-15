import type { LiveExampleOptions } from './live-example';

export const integrationStacks = ['Script', 'TypeScript', 'React', 'Vue', 'Nuxt', 'Svelte', 'Angular'] as const;
export type Stack = (typeof integrationStacks)[number];

export function frameworkLogo(stack: Stack): string {
  const key = stack === 'Script' ? 'js' : stack === 'TypeScript' ? 'ts' : stack.toLowerCase();
  return `/img/${key}.png`;
}

type SnippetSettings = Partial<Omit<LiveExampleOptions, 'preset' | 'theme'>> & {
  preset?: LiveExampleOptions['preset'] | '';
  theme?: LiveExampleOptions['theme'] | '';
};

type FileExample = { file: string; code: string };
type Snippet = FileExample & { caption: string; command: string; extra?: FileExample };
type Option = string | boolean;
const base = '@desource/context7-widget';

function attribute(value: Option): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\r', '&#13;')
    .replaceAll('\n', '&#10;');
}

function literal(value: Option): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function kebab(key: string): string {
  return key.replace(/[A-Z]/g, (char) => '-' + char.toLowerCase());
}

export function snippetFor(stack: Stack = 'Script', settings: SnippetSettings = {}): Snippet {
  const {
    library = '/owner/repo',
    preset = 'glass',
    theme = 'dark',
    color = '#7cffb2',
    triggerMode = 'none',
    ...options
  } = settings;
  const pkg = stack === 'TypeScript' ? base : `${base}-${stack.toLowerCase()}`;
  const command = `npm install ${pkg}`;
  const custom = triggerMode !== 'none';
  const slot = triggerMode === 'slot';
  const external = triggerMode === 'external' || (custom && (stack === 'Script' || stack === 'TypeScript'));
  const label = options.launcherLabel || 'Ask docs';
  const trigger = external ? '#docs-trigger' : custom || undefined;
  // An external button can appear in a Vue template. Keep braces literal there.
  const text = attribute(label).replaceAll('{', '&#123;').replaceAll('}', '&#125;');
  const externalButton = `<button id="docs-trigger" type="button">${text}</button>`;

  // Nuxt's Vue component requires a library prop even when module defaults exist.
  const entries = Object.entries({
    library: stack === 'Nuxt' ? undefined : library,
    preset,
    theme,
    color,
    ...options,
    customTrigger: stack === 'Nuxt' ? undefined : trigger
  }).filter((entry): entry is [string, Option] => entry[1] !== undefined && entry[1] !== '');

  function lines(indent: number, render: (key: string, value: Option) => string, separator = '\n') {
    return entries.map(([key, value]) => ' '.repeat(indent) + render(key, value)).join(separator);
  }
  const fields = (indent: number) => lines(indent, (key, value) => `${key}: ${literal(value)}`, ',\n');
  const jsx = (key: string, value: Option) => `${key}={${literal(value)}}`;
  const vue = (key: string, value: Option) =>
    typeof value === 'boolean' ? `:${kebab(key)}="${value}"` : `${kebab(key)}="${attribute(value)}"`;
  const vueEnd = slot ? '>\n    <template #trigger="{ label }">● {{ label }}</template>\n  </Context7Widget>' : '/>';

  switch (stack) {
    case 'Script':
      return {
        file: 'index.html',
        command: '',
        caption: custom
          ? 'Add the button and script to the page. The script binds the button by ID.'
          : 'Paste this script just before the closing body tag.',
        code: `${external ? externalButton + '\n' : ''}<script async
  src="https://context7.desourcelabs.com/widget.js"
${lines(2, (key, value) => `data-${kebab(key)}="${attribute(value)}"`)}
></script>`
      };
    case 'TypeScript':
      return {
        command,
        file: 'main.ts',
        caption: custom
          ? 'Add the button to your HTML, then mount the widget in your browser entry point.'
          : 'Mount the widget in your browser entry point.',
        extra: external ? { file: 'index.html', code: externalButton } : undefined,
        code: `import { mountContext7Widget } from "${pkg}";

mountContext7Widget({
${fields(2)}
});`
      };
    case 'Nuxt': {
      const props = [vue('library', library)];
      if (trigger) props.push(vue('customTrigger', trigger));
      return {
        command,
        file: 'nuxt.config.ts',
        caption: 'Register the module, then mount the widget alongside NuxtPage in app.vue.',
        extra: {
          file: 'app.vue',
          code: `<template>
  <NuxtPage />
  ${external ? externalButton + '\n  ' : ''}<Context7Widget ${props.join(' ')}${slot ? '' : ' '}${vueEnd}
</template>`
        },
        code: `export default defineNuxtConfig({
  modules: ["${pkg}"],
  context7Widget: {
    defaults: {
${fields(6)}
    }
  }
});`
      };
    }
    case 'Vue':
    case 'Svelte': {
      const isVue = stack === 'Vue';
      const imports = `<script${isVue ? ' setup' : ''}>
  import { Context7Widget } from "${pkg}";
  import "${pkg}/styles.css";
</script>`;
      const component = isVue
        ? `<template>
  ${external ? externalButton + '\n  ' : ''}<Context7Widget
${lines(4, vue)}
  ${vueEnd}
</template>`
        : `${external ? '<button id="docs-trigger" type="button">{' + literal(label) + '}</button>\n' : ''}<Context7Widget
${lines(2, jsx)}
${slot ? '>\n  {#snippet trigger({ label })}● {label}{/snippet}\n</Context7Widget>' : '/>'}`;
      return {
        command,
        file: isVue ? 'DocsHelp.vue' : 'DocsHelp.svelte',
        caption: 'Render <DocsHelp /> in your site layout.',
        code: `${imports}\n\n${component}`
      };
    }
    case 'React': {
      const button = `<button id="docs-trigger" type="button">{${literal(label)}}</button>`;
      const component = `<Context7Widget
${lines(6, jsx)}${slot ? '\n      trigger={({ label }) => <span>● {label}</span>}' : ''}
    />`;
      return {
        command,
        file: 'DocsHelp.tsx',
        caption: 'Render <DocsHelp /> in your site layout.',
        code: `import { Context7Widget } from "${pkg}/component";
import "${pkg}/styles.css";

export function DocsHelp() {
  return (
    ${external ? '<>\n      ' + button + '\n      ' + component.replaceAll('\n', '\n  ') + '\n    </>' : component}
  );
}`
      };
    }
    case 'Angular': {
      const components = slot ? 'Context7Widget, Context7WidgetTrigger' : 'Context7Widget';
      return {
        command,
        file: 'docs-help.ts',
        caption: 'Import DocsHelp in your layout and render <docs-help />.',
        code: `import { Component } from "@angular/core";
import { ${components} } from "${pkg}";

@Component({
  selector: "docs-help",
  standalone: true,
  imports: [${components}],
  template: \`
    ${external ? '<button id="docs-trigger" type="button">{{ label }}</button>\n    ' : ''}<context7-widget
${lines(6, (key) => `[${key}]="options.${key}"`)}
    ${slot ? '>\n      <span context7WidgetTrigger>● {{ label }}</span>\n    </context7-widget>' : '/>'}
  \`
})
export class DocsHelp {
  ${external || slot ? 'readonly label = ' + literal(label) + ';\n  ' : ''}readonly options = {
${fields(4)}
  } as const;
}`,
        extra: { file: 'styles.css', code: `@import "${pkg}/styles.css";` }
      };
    }
  }
}
