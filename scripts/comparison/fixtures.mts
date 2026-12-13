import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { build } from 'vite';

export type Framework = 'angular' | 'react' | 'svelte' | 'vue' | 'nuxt';

const description = 'Learn how to install the SDK and make your first request.';
export const host = `<main><h1>Documentation</h1><p>${description}</p></main>`;
export const library = '/acme/sdk';

export function html(body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Documentation</title><meta name="description" content="${description}">
<link rel="icon" href="data:,"></head><body>${body}</body></html>`;
}

// Build inside each workspace package to resolve its pinned framework and compiler.
export async function buildFixture(framework: Framework, withWidget: boolean, outDir: string): Promise<void> {
  const pkg = resolve(import.meta.dirname, '../../packages', framework);
  const root = await mkdtemp(join(pkg, '.comparison-'));
  const write = (name: string, content: string) => writeFile(join(root, name), content);
  const name = `@desource/context7-widget-${framework}`;
  const imports = withWidget ? `import { Context7Widget } from '${name}';` : '';
  const styled = withWidget ? `${imports} import '${name}/styles.css';` : '';
  const tag = framework === 'angular' ? 'context7-widget' : 'Context7Widget';
  const template = host + (withWidget ? `<${tag} library="${library}" />` : '');
  const run = (bin: string, command: string) =>
    promisify(execFile)(process.execPath, [join(pkg, 'node_modules', bin), command], {
      cwd: root,
      env: { ...process.env, CI: 'true', NUXT_TELEMETRY_DISABLED: '1' }
    });

  try {
    if (framework === 'nuxt') {
      const head = {
        htmlAttrs: { lang: 'en' },
        title: 'Documentation',
        meta: [{ name: 'description', content: description }],
        link: [{ rel: 'icon', href: 'data:,' }]
      };
      await mkdir(join(root, 'app'));
      await write('app/app.vue', `<template>${template}</template>`);
      await write(
        'nuxt.config.ts',
        `
        ${withWidget ? `import widget from '${name}';` : ''}
        export default defineNuxtConfig({
          buildId: 'comparison',
          compatibilityDate: '2026-01-01',
          app: { head: ${JSON.stringify(head)} },
          modules: [${withWidget ? 'widget' : ''}]
        });`
      );
      await run('nuxt/bin/nuxt.mjs', 'generate');
      return await cp(join(root, '.output/public'), outDir, { recursive: true });
    }

    if (framework === 'angular') {
      const options = {
        browser: 'main.ts',
        index: 'index.html',
        tsConfig: 'tsconfig.json',
        styles: withWidget ? ['../dist/styles.css'] : [],
        outputPath: 'dist',
        optimization: true,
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
        ${imports}
        @Component({ selector: 'docs-app', imports: [${withWidget ? 'Context7Widget' : ''}], template: '${template}' })
        class App {}
        bootstrapApplication(App);`
      );
      await run('@angular/cli/bin/ng.js', 'build');
      return await cp(join(root, 'dist/browser'), outDir, { recursive: true });
    }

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
        createRoot(document.getElementById('app')).render(<>${template}</>);`
      );
    } else {
      const vue = framework === 'vue';
      const script = `<script${vue ? ' setup' : ''}>${styled}</script>`;
      await write(`App.${framework}`, script + (vue ? `<template>${template}</template>` : template));
      const mount = vue
        ? "import { createApp } from 'vue'; createApp(App).mount('#app');"
        : "import { mount } from 'svelte'; mount(App, { target: document.getElementById('app') });";
      await write('main.jsx', `import App from './App.${framework}'; ${mount}`);
    }
    await build({ root, logLevel: 'error', build: { outDir: resolve(outDir) } });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
