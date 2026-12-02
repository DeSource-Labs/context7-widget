import { defineNuxtConfig } from 'nuxt/config';
import { fileURLToPath } from 'node:url';
import context7Widget from '../../../src/module';

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  modules: [context7Widget],
  vite: { root: fileURLToPath(new URL('.', import.meta.url)) },
  context7Widget: {
    lazy: true,
    defaults: { library: '/vercel/nuxt', theme: 'dark', preset: 'glass' }
  }
});
