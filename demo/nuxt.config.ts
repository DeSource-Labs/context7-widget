import { defineNuxtConfig } from 'nuxt/config';
import { firefoxViewportBootstrap } from './app/lib/firefox-viewport';

export default defineNuxtConfig({
  compatibilityDate: '2026-07-15',
  modules: ['./modules/lazy-loading-snippets', '@desource/context7-widget-nuxt'],
  context7Widget: { lazy: true },
  css: ['~/assets/styles/main.scss'],
  devtools: { enabled: false },
  ssr: true,
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      script: [{ key: 'firefox-viewport', innerHTML: firefoxViewportBootstrap }],
      title: 'DeSource Context7 Widget · Go straight to the source',
      meta: [
        {
          name: 'description',
          content:
            'Let visitors ask questions on your site. Context7 answers from your docs. DeSource lets you style the chat and use your own help button.'
        },
        { property: 'og:title', content: 'DeSource Context7 Widget · Go straight to the source' },
        {
          property: 'og:description',
          content:
            'Your docs assistant should look like it belongs. Keep Context7 answers, match your design, and help visitors try your product. Free and open source.'
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: 'https://context7.desourcelabs.com' },
        { property: 'og:image', content: 'https://context7.desourcelabs.com/og.jpg' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:type', content: 'image/jpeg' },
        {
          property: 'og:image:alt',
          content: 'Context7 chat, your design. A free, customizable widget upgrade by DeSource Labs.'
        },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: 'https://context7.desourcelabs.com/og.jpg' },
        { name: 'theme-color', content: '#0a0d0e' }
      ],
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
    prerender: {
      routes: [
        '/',
        '/playground',
        '/docs',
        '/docs/context7',
        '/docs/upgrade',
        '/docs/triggers',
        '/docs/assistant',
        '/docs/lazy',
        '/docs/presets',
        '/docs/css',
        '/docs/parts',
        '/live'
      ]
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
