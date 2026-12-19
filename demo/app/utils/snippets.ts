import type { LiveExampleOptions } from './live-example';

export const integrationStacks = ['Script', 'TypeScript', 'React', 'Vue', 'Nuxt', 'Svelte', 'Angular'] as const;
export type Stack = (typeof integrationStacks)[number];

const logoKeys: Partial<Record<Stack, string>> = { Script: 'js', TypeScript: 'ts' };

export function frameworkLogo(stack: Stack): string {
  return `/img/${logoKeys[stack] ?? stack.toLowerCase()}.png`;
}

type SnippetSettings = Partial<Omit<LiveExampleOptions, 'preset' | 'theme' | 'headerIcon'>> & {
  headerIcon?: string | false;
  preset?: LiveExampleOptions['preset'] | '';
  theme?: LiveExampleOptions['theme'] | '';
};

type FileExample = { file: string; code: string };
type Snippet = FileExample & { caption: string; command: string; extra?: FileExample };
type Option = string | boolean | string[];
const base = '@desource/context7-widget';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\r', '&#13;')
    .replaceAll('\n', '&#10;');
}

function attribute(key: string, value: Option): string {
  if (Array.isArray(value)) {
    // Single quotes keep the JSON readable in HTML and Vue bindings.
    const json = escapeHtml(JSON.stringify(value)).replaceAll("'", '&#39;');
    return `${key}='${json}'`;
  }
  return `${key}="${escapeHtml(String(value)).replaceAll('"', '&quot;')}"`;
}

function literal(value: Option): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function kebab(key: string): string {
  return key.replace(/[A-Z]/g, (char) => '-' + char.toLowerCase());
}

function vue(key: string, value: Option): string {
  return attribute((typeof value === 'string' ? '' : ':') + kebab(key), value);
}

function jsx(key: string, value: Option): string {
  return `${key}={${literal(value)}}`;
}

function prepareSnippet(stack: Stack, settings: SnippetSettings) {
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
  const text = escapeHtml(label).replaceAll('{', '&#123;').replaceAll('}', '&#125;');
  const button = external ? `<button id="docs-trigger" type="button">${text}</button>` : '';
  const jsxButton = external ? `<button id="docs-trigger" type="button">{${literal(label)}}</button>` : '';

  // Nuxt's Vue component requires a library prop even when module defaults exist.
  const entries = Object.entries({
    library: stack === 'Nuxt' ? undefined : library,
    preset,
    theme,
    color,
    ...options,
    customTrigger: stack === 'Nuxt' ? undefined : trigger
  }).filter(
    (entry): entry is [string, Option] => entry[1] !== undefined && (entry[1] !== '' || entry[0] === 'initialMessage')
  );

  function lines(indent: number, render: (key: string, value: Option) => string, separator = '\n') {
    return entries.map(([key, value]) => ' '.repeat(indent) + render(key, value)).join(separator);
  }
  const fields = (indent: number) => lines(indent, (key, value) => `${key}: ${literal(value)}`, ',\n');
  const vueEnd = slot ? '>\n    <template #trigger="{ label }">● {{ label }}</template>\n  </Context7Widget>' : '/>';

  return {
    pkg,
    command,
    library,
    lines,
    fields,
    slot,
    trigger,
    label,
    inline: options.position === 'inline',
    button,
    jsxButton,
    vueEnd
  };
}

type Context = ReturnType<typeof prepareSnippet>;

function scriptSnippet({ inline, button, lines }: Context): Snippet {
  let caption = 'Paste this script just before the closing body tag.';
  if (inline) caption = 'Place the script where you want the panel to appear.';
  if (button) caption += ' The script binds the button by ID.';
  return {
    file: 'index.html',
    command: '',
    caption,
    code: `${button && button + '\n'}<script async
  src="https://context7.desourcelabs.com/widget.js"
${lines(2, (key, value) => attribute(`data-${kebab(key)}`, value))}
></script>`
  };
}

function typeScriptSnippet({ command, pkg, inline, button, fields }: Context): Snippet {
  const html = [button, inline && '<div id="docs-chat"></div>'].filter(Boolean).join('\n');
  return {
    command,
    file: 'main.ts',
    caption: html
      ? 'Add the HTML where the widget belongs, then mount it in your browser entry point.'
      : 'Mount the widget in your browser entry point.',
    extra: html ? { file: 'index.html', code: html } : undefined,
    code: `import { mountContext7Widget } from "${pkg}";

mountContext7Widget({
${fields(2)}
}${inline ? ', "#docs-chat"' : ''});`
  };
}

function nuxtSnippet({ command, pkg, library, trigger, button, fields, slot, vueEnd }: Context): Snippet {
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
  ${button && button + '\n  '}<Context7Widget ${props.join(' ')}${slot ? '' : ' '}${vueEnd}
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

function componentImports(pkg: string, setup = ''): string {
  return `<script${setup}>
  import { Context7Widget } from "${pkg}";
  import "${pkg}/styles.css";
</script>`;
}

const componentCaption = 'Render <DocsHelp /> in your site layout.';

function vueSnippet({ command, pkg, button, lines, vueEnd }: Context): Snippet {
  return {
    command,
    file: 'DocsHelp.vue',
    caption: componentCaption,
    code: `${componentImports(pkg, ' setup')}

<template>
  ${button && button + '\n  '}<Context7Widget
${lines(4, vue)}
  ${vueEnd}
</template>`
  };
}

function svelteSnippet({ command, pkg, jsxButton, lines, slot }: Context): Snippet {
  return {
    command,
    file: 'DocsHelp.svelte',
    caption: componentCaption,
    code: `${componentImports(pkg)}

${jsxButton && jsxButton + '\n'}<Context7Widget
${lines(2, jsx)}
${slot ? '>\n  {#snippet trigger({ label })}● {label}{/snippet}\n</Context7Widget>' : '/>'}`
  };
}

function reactSnippet({ command, pkg, jsxButton, lines, slot }: Context): Snippet {
  const component = `<Context7Widget
${lines(6, jsx)}${slot ? '\n      trigger={({ label }) => <span>● {label}</span>}' : ''}
    />`;
  return {
    command,
    file: 'DocsHelp.tsx',
    caption: componentCaption,
    code: `import { Context7Widget } from "${pkg}/component";
import "${pkg}/styles.css";

export function DocsHelp() {
  return (
    ${jsxButton ? '<>\n      ' + jsxButton + '\n      ' + component.replaceAll('\n', '\n  ') + '\n    </>' : component}
  );
}`
  };
}

function angularSnippet({ command, pkg, button, label, fields, lines, slot }: Context): Snippet {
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
    ${button ? '<button id="docs-trigger" type="button">{{ label }}</button>\n    ' : ''}<context7-widget
${lines(6, (key) => `[${key}]="options.${key}"`)}
    ${slot ? '>\n      <span context7WidgetTrigger>● {{ label }}</span>\n    </context7-widget>' : '/>'}
  \`
})
export class DocsHelp {
  ${button || slot ? 'readonly label = ' + literal(label) + ';\n  ' : ''}readonly options = {
${fields(4)}
  } as const;
}`,
    extra: { file: 'styles.css', code: `@import "${pkg}/styles.css";` }
  };
}

const renderers: Record<Stack, (context: Context) => Snippet> = {
  Script: scriptSnippet,
  TypeScript: typeScriptSnippet,
  Nuxt: nuxtSnippet,
  Vue: vueSnippet,
  Svelte: svelteSnippet,
  React: reactSnippet,
  Angular: angularSnippet
};

export function snippetFor(stack: Stack = 'Script', settings: SnippetSettings = {}): Snippet {
  return renderers[stack](prepareSnippet(stack, settings));
}
