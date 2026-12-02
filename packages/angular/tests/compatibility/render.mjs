import '@angular/compiler';
import assert from 'node:assert/strict';
import { log } from 'node:console';
import { rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import linker from '@angular/compiler-cli/linker/babel';
import * as core from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';

assert.equal(core.VERSION.full, argv[2]);
const library = fileURLToPath(import.meta.resolve('@desource/context7-widget-angular'));
const { transformFileAsync } = createRequire(import.meta.resolve('@angular/compiler-cli/package.json'))('@babel/core');
const linked = await transformFileAsync(library, { plugins: [linker], configFile: false, babelrc: false });
assert.ok(linked?.code, 'The consumer Angular linker must produce a compiled package.');
assert.doesNotMatch(linked.code, /ɵɵngDeclare(?:Component|Directive|Injectable|Factory)\(/);
// Unlink the fixture copy before writing so pnpm's shared store remains unchanged.
await rm(library);
await writeFile(library, linked.code);

const { Context7WidgetService, provideContext7Widget } = await import('@desource/context7-widget-angular');
const { Consumer } = await import('./out/consumer.js');
const zoneless = core.provideZonelessChangeDetection ?? core.provideExperimentalZonelessChangeDetection;
let fetches = 0;
globalThis.fetch = () => {
  fetches++;
  return Promise.reject(new Error('Server rendering must not fetch.'));
};
const html = await renderApplication(
  async (context) => {
    const app = await bootstrapApplication(
      Consumer,
      {
        providers: [
          zoneless(),
          provideServerRendering(),
          provideContext7Widget({ title: 'Compatibility docs', theme: 'light', customTrigger: true })
        ]
      },
      context
    );
    const service = app.injector.get(Context7WidgetService);
    assert.deepEqual(service.getMessages(), []);
    assert.equal(service.get(), undefined, 'Server rendering must not register a browser widget.');
    assert.throws(() => service.mount({ library: '/compatibility/docs' }), /only available in a browser/);
    return app;
  },
  {
    document: '<!doctype html><html><body><compatibility-app></compatibility-app></body></html>',
    url: 'http://localhost/',
    allowedHosts: ['localhost']
  }
);
assert.match(html, /<context7-widget\b/);
assert.match(html, /<dialog\b/);
assert.ok(html.includes('Compatibility docs'));
assert.ok(html.includes('Projected compatibility trigger'));
assert.ok(html.includes('library="/compatibility/docs"'));
assert.ok(html.includes('theme="light"'));
assert.ok(html.includes('compatibility:false:false:0'));
assert.ok(!html.includes('context7-widget-panel-'), 'Server rendering must not run browser lifecycle setup.');
assert.equal(fetches, 0);
assert.equal('Zone' in globalThis, false);
log(`Angular ${core.VERSION.full}: packed install, strict types/templates, linker, and zoneless SSR passed.`);
