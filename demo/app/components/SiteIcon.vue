<script lang="ts">
const paths: Record<string, string[]> = {
  arrow: ['M4 12h15m-6-6 6 6-6 6'],
  out: ['M5 19 18.5 5.5M6.5 5.5h12v12'],
  down: ['m6 9 6 6 6-6'],
  right: ['m9 6 6 6-6 6'],
  up: ['M12 20V4m-7 7 7-7 7 7'],
  close: ['m6 6 12 12M6 18 18 6'],
  check: ['m4 12 5 5L20 6'],
  menu: ['M3 7h18', 'M3 17h18'],
  search: ['M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5'],
  ask: [
    'M12 4h-6a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h2v3l5-3h5a3 3 0 0 0 3-3v-4M7 10h5m-5 4h8',
    'M18 1l1.3 3.7L23 6l-3.7 1.3L18 11l-1.3-3.7L13 6l3.7-1.3Z'
  ],
  expand: ['M14.5 3.5h6v6M20 4l-6 6', 'M9.5 20.5h-6v-6M4 20l6-6'],
  copy: ['M10 8H19Q21 8 21 10V19Q21 21 19 21H10Q8 21 8 19V10Q8 8 10 8Z', 'M4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1'],
  code: ['m7 6-5 6 5 6', 'm17 6 5 6-5 6', 'M14 3l-4 18'],
  terminal: ['M4 5l7 7-7 7', 'M13 18h7'],
  lab: [
    'M3 7h3m5 0h10M6 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Z',
    'M3 17h10m5 0h3M13 17a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0Z'
  ],
  book: ['M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  desktop: ['M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 13v4m-4 0h8'],
  phone: ['M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM11 19h2'],
  moon: ['M20.8 14A9 9 0 1 1 10 3.1 8.5 8.5 0 0 0 20.8 14Z'],
  sun: [
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5'
  ],
  reset: ['M3.5 5v6h6M4 10A8.4 8.4 0 1 1 5 17'],
  box: ['M12 2 2.8 7v10L12 22l9.2-5V7ZM3 7l9 5 9-5m-9 5v10M7.4 4.5l9.2 5'],
  panes: ['M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM3 9h18', 'M9 9v11'],
  layers: ['m12 3-10 5 10 5 10-5Z', 'M2 12l10 5 10-5', 'M2 16l10 5 10-5'],
  info: ['M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 16v-5m0-3v.2'],
  hash: ['M10 3 6 21m12-18-4 18M4 9h17M3 15h17'],
  cursor: ['m4 3 16 7-7 2.5-3 7.5ZM13 13l7 7'],
  contrast: ['M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 3v18'],
  list: ['M9 5h12M9 19h12M3 5h1M3 19h1', 'M3 12h1M9 12h12']
};
</script>

<script setup lang="ts">
import { context7LogoPath } from '@desource/context7-widget/kit';
withDefaults(defineProps<{ name: string; size?: number }>(), { size: 18 });
</script>

<template>
  <svg
    :class="`site-icon icon-${name}`"
    :width="size"
    :height="size"
    :viewBox="name === 'context' ? '0 0 28 28' : '0 0 24 24'"
    stroke="currentColor"
    fill="none"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="1.75"
    aria-hidden="true"
  >
    <path
      v-if="name === 'github'"
      stroke="none"
      fill="currentColor"
      d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.82a9.6 9.6 0 0 1 2.5.34c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.77c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"
    />
    <g v-else-if="name === 'context'" stroke="none">
      <rect width="28" height="28" rx="5" fill="currentColor" />
      <path :d="context7LogoPath" fill="var(--cutout,#0b1111)" />
    </g>
    <g v-else-if="name === 'rotate'">
      <rect x="8" y="5" width="8" height="14" rx="1.5" transform="rotate(-45 12 12)" />
      <path d="M14 2a10 10 0 0 1 8 8l-4-2m4 2V6M10 22a10 10 0 0 1-8-8l4 2m-4-2v4" />
    </g>
    <template v-else>
      <path v-for="d in paths[name]" :key="d" :d="d" :pathLength="name === 'check' ? 1 : undefined" />
      <path v-if="name === 'book'" opacity="0" d="M12 6q4-4 9-4v14q-5 0-9 4" />
    </template>
  </svg>
</template>
