import { defineNuxtConfig } from 'nuxt/config';
import { firefoxViewportBootstrap } from './app/lib/firefox-viewport';
import { defaultSiteUrl, publicPages } from './shared/seo';

const staticAssets = { headers: { 'cache-control': 'public, max-age=2592000' } }; // 30 days

export default defineNuxtConfig({
  compatibilityDate: '2026-07-15',
  modules: ['./modules/lazy-loading-snippets', '@desource/context7-widget-nuxt'],
  context7Widget: { lazy: true },
  css: ['~/assets/styles/main.scss'],
  devtools: { enabled: false },
  ssr: true,
  features: { inlineStyles: true },
  routeRules: {
    '/img/**': staticAssets,
    '/logo/**': staticAssets,
    '/fonts/**': staticAssets
  },
  hooks: {
    'build:manifest'(manifest) {
      // Let the hero check the visitor's motion preference before fetching WebGL.
      const grid = manifest['components/GridScan.vue'];
      if (grid) grid.prefetch = false;
    }
  },
  experimental: {
    defaults: { nuxtLink: { prefetchOn: { interaction: true, visibility: false } } }
  },
  runtimeConfig: {
    public: { siteUrl: defaultSiteUrl, siteIndexable: process.env.VERCEL_ENV !== 'preview' }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      script: [{ key: 'firefox-viewport', innerHTML: firefoxViewportBootstrap }],
      meta: [{ name: 'theme-color', content: '#0a0d0e' }],
      link: [
        {
          rel: 'preload',
          as: 'font',
          href: '/fonts/dm-sans-latin.woff2',
          type: 'font/woff2',
          crossorigin: 'anonymous'
        },
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', href: '/logo/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
        { rel: 'icon', href: '/logo/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
        { rel: 'apple-touch-icon', href: '/logo/apple-touch-icon.png', sizes: '180x180' },
        { rel: 'manifest', href: '/site.webmanifest' }
      ]
    }
  },
  nitro: {
    compressPublicAssets: true,
    hooks: {
      'prerender:config'(config) {
        // A Vercel build can otherwise reuse HTML and crawler files from a previous Node build.
        config.serveStatic = false;
      }
    },
    prerender: {
      routes: [...publicPages.map(({ path }) => path), '/live', '/robots.txt', '/sitemap.xml', '/llms.txt']
    }
  },
  vite: {
    build: {
      modulePreload: {
        polyfill: false
      }
    },
    optimizeDeps: {
      include: ['postprocessing', 'three']
    }
  },
  typescript: {
    strict: true
  }
});
