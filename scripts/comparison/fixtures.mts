import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { build } from 'vite';
import { extractLoadingSnippets, loadingSources } from '../../demo/modules/lazy-loading-snippets.ts';

export type Framework = 'angular' | 'react' | 'svelte' | 'vue' | 'nuxt';
export type Mode = 'baseline' | 'eager' | 'deferred';

const description = 'Learn how to install the SDK and make your first request.';
export const host = `<main><h1>Documentation</h1><p>${description}</p></main>`;
export const library = '/acme/sdk';

export function html(body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Documentation</title><meta name="description" content="${description}">
<link rel="icon" href="data:,"></head><body>${body}</body></html>`;
}

type Write = (name: string, content: string) => Promise<void>;

function template(framework: Framework, mode: Mode) {
  if (mode === 'baseline') return host;
  if (mode === 'deferred') return host + (framework === 'angular' ? '<app-docs-help />' : '<DocsHelp />');
  const tag = framework === 'angular' ? 'context7-widget' : 'Context7Widget';
  return host + `<${tag} library="${library}" />`;
}

function widgetImport(framework: Exclude<Framework, 'nuxt'>, mode: Mode) {
  if (mode === 'baseline') return '';
  if (mode === 'eager') return `import { Context7Widget } from '@desource/context7-widget-${framework}';`;
  if (framework === 'vue' || framework === 'svelte') return `import DocsHelp from './DocsHelp.${framework}';`;
  const file = framework === 'angular' ? 'docs-help' : 'DocsHelp';
  return `import { DocsHelp } from './${file}';`;
}

// Compile the first-click examples from the docs site, including their deferred CSS.
async function writeSnippets(framework: Framework, pkg: string, write: Write) {
  const { heading, filenames } = loadingSources[framework];
  const readme = await readFile(join(pkg, 'README.md'), 'utf8');
  const snippets = extractLoadingSnippets(readme, heading, filenames);
  await Promise.all(
    snippets.map(({ filename, code }) => {
      const source = code
        .replace('/owner/repo', library)
        .replace('Ask docs', 'Ask Docs AI')
        .replace('@desource/context7-widget-angular/styles.css', '../dist/styles.css');
      return write(filename === 'nuxt.config.ts' ? 'defaults.ts' : filename, source);
    })
  );
}

async function writeNuxt(mode: Mode, write: Write) {
  const deferred = mode === 'deferred';
  const withWidget = mode !== 'baseline';
  const head = {
    htmlAttrs: { lang: 'en' },
    title: 'Documentation',
    meta: [{ name: 'description', content: description }],
    link: [{ rel: 'icon', href: 'data:,' }]
  };
  const script = deferred ? '<script setup>import DocsHelp from "../DocsHelp.vue";</script>' : '';
  await write('app/app.vue', `${script}<template>${template('nuxt', mode)}</template>`);
  await write(
    'nuxt.config.ts',
    `
        ${withWidget ? "import widget from '@desource/context7-widget-nuxt';" : ''}
        ${deferred ? "import defaults from './defaults';" : ''}
        export default defineNuxtConfig({
          buildId: 'comparison',
          compatibilityDate: '2026-01-01',
          app: { head: ${JSON.stringify(head)} },
          ${deferred ? 'context7Widget: defaults.context7Widget,' : ''}
          modules: [${withWidget ? 'widget' : ''}]
        });`
  );
}

async function writeAngular(mode: Mode, write: Write) {
  const component = mode === 'deferred' ? 'DocsHelp' : 'Context7Widget';
  const options = {
    browser: 'main.ts',
    index: 'index.html',
    tsConfig: 'tsconfig.json',
    styles: mode === 'eager' ? ['../dist/styles.css'] : [],
    outputPath: 'dist',
    optimization: true,
    statsJson: true,
    sourceMap: false
  };
  const app = {
    projectType: 'application',
    root: '',
    architect: { build: { builder: '@angular/build:application', options } }
  };
  await write('angular.json', JSON.stringify({ version: 1, projects: { app } }));
  await write('tsconfig.json', JSON.stringify({ extends: '../demo/tsconfig.app.json', files: ['main.ts'] }));
  await write('index.html', html('<docs-app></docs-app>'));
  await write(
    'main.ts',
    `
        import { Component } from '@angular/core';
        import { bootstrapApplication } from '@angular/platform-browser';
        ${widgetImport('angular', mode)}
        @Component({ selector: 'docs-app', imports: [${mode === 'baseline' ? '' : component}], template: '${template('angular', mode)}' })
        class App {}
        bootstrapApplication(App);`
  );
}

async function writeVite(framework: Exclude<Framework, 'angular' | 'nuxt'>, mode: Mode, write: Write) {
  const imports = widgetImport(framework, mode);
  const body = template(framework, mode);
  const styled = mode === 'eager' ? `${imports} import '@desource/context7-widget-${framework}/styles.css';` : imports;
  const plugin = {
    react: "import plugin from '@vitejs/plugin-react';",
    vue: "import plugin from '@vitejs/plugin-vue';",
    svelte: "import { svelte as plugin } from '@sveltejs/vite-plugin-svelte';"
  }[framework];
  await write('vite.config.mjs', `${plugin} export default { plugins: [plugin()] };`);
  await write('index.html', html('<div id="app"></div><script type="module" src="/main.jsx"></script>'));
  if (framework === 'react') {
    await write(
      'main.jsx',
      `
        import { createRoot } from 'react-dom/client';
        ${styled}
        createRoot(document.getElementById('app')).render(<>${body}</>);`
    );
  } else {
    const vue = framework === 'vue';
    const script = `<script${vue ? ' setup' : ''}>${styled}</script>`;
    await write(`App.${framework}`, script + (vue ? `<template>${body}</template>` : body));
    const mount = vue
      ? "import { createApp } from 'vue'; createApp(App).mount('#app');"
      : "import { mount } from 'svelte'; mount(App, { target: document.getElementById('app') });";
    await write('main.jsx', `import App from './App.${framework}'; ${mount}`);
  }
}

// Build inside each workspace package to resolve its pinned framework and compiler.
export async function buildFixture(framework: Framework, mode: Mode, outDir: string): Promise<void> {
  const pkg = resolve(import.meta.dirname, '../../packages', framework);
  const root = await mkdtemp(join(pkg, '.comparison-'));
  const write = (name: string, content: string) => writeFile(join(root, name), content);
  const run = (bin: string, command: string) =>
    promisify(execFile)(process.execPath, [join(pkg, 'node_modules', bin), command], {
      cwd: root,
      env: { ...process.env, CI: 'true', NUXT_TELEMETRY_DISABLED: '1' }
    });

  try {
    if (mode === 'deferred') await writeSnippets(framework, pkg, write);
    if (framework === 'nuxt') {
      await mkdir(join(root, 'app'));
      await writeNuxt(mode, write);
      await run('nuxt/bin/nuxt.mjs', 'generate');
      return await cp(join(root, '.output/public'), outDir, { recursive: true });
    }

    if (framework === 'angular') {
      await writeAngular(mode, write);
      await run('@angular/cli/bin/ng.js', 'build');
      // Match the file in Lighthouse's unused-JS audit to its Angular CLI inputs.
      await cp(join(root, 'dist/browser-stats.json'), resolve(`output/comparison/angular-${mode}-stats.json`));
      return await cp(join(root, 'dist/browser'), outDir, { recursive: true });
    }

    await writeVite(framework, mode, write);
    await build({ root, logLevel: 'error', build: { outDir: resolve(outDir) } });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
