import { defineNuxtConfig } from 'nuxt/config';
import context7Widget from '../../../src/module';

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  modules: [context7Widget],
  context7Widget: {
    lazy: true,
    defaults: { library: '/vercel/nuxt', theme: 'dark', preset: 'glass' }
  }
});
