<script setup lang="ts">
import { context7LogoPath } from '@desource/context7-widget/kit';
defineProps({ editor: Boolean });
</script>
<template>
  <svg
    class="signal"
    viewBox="0 0 600 350"
    fill="none"
    :aria-label="
      editor
        ? 'Context7 supplies your library docs to a coding assistant'
        : 'Context7 answers questions about your library in the DeSource widget'
    "
    role="img"
  >
    <defs>
      <linearGradient id="sel" x1="0" x2="1" y1="0" y2=".6">
        <stop stop-color="#bcffdd" />
        <stop offset=".55" stop-color="#7bfbc1" />
        <stop offset="1" stop-color="#56cd9c" />
      </linearGradient>
      <linearGradient id="edge">
        <stop stop-color="#538677" />
        <stop offset=".45" stop-color="#e0fff0" />
        <stop offset=".55" stop-color="#65c7aa" />
        <stop offset="1" stop-color="#356255" />
      </linearGradient>
      <linearGradient id="page" x1="0" x2=".8" y1="1" y2=".1">
        <stop stop-color="#1e3b35" />
        <stop offset="1" stop-color="#172420" />
      </linearGradient>
      <pattern id="iso" width="70" height="40" patternUnits="userSpaceOnUse">
        <path d="M0 0 70 40M0 40 70 0" stroke="#5ba288" stroke-width=".7" opacity=".4" />
      </pattern>
      <radialGradient id="cloud">
        <stop stop-color="white" />
        <stop offset=".68" stop-color="white" stop-opacity=".56" />
        <stop offset="1" stop-color="white" stop-opacity="0" />
      </radialGradient>
      <mask id="isoFade"><rect width="600" height="350" fill="url(#cloud)" /></mask>
      <radialGradient id="softGlow">
        <stop stop-color="#35ffac" stop-opacity=".45" />
        <stop offset="1" stop-color="#35ffac" stop-opacity="0" />
      </radialGradient>
      <g id="pad">
        <path d="M-65 0v12q0 4 6 7l50 28q9 5 18 0l50-28q6-3 6-7V0" fill="#111c19" stroke="url(#edge)" />
        <path
          d="M-59 -7 -10 -35 Q0 -41 10 -35 L59 -7 Q71 0 59 7 L10 35 Q0 41 -10 35L-59 7Q-71 0 -59 -7Z"
          fill="url(#page)"
          stroke="url(#edge)"
        />
      </g>
    </defs>
    <g mask="url(#isoFade)">
      <rect width="600" height="350" fill="url(#iso)" />
      <g
        v-for="(point, i) in [
          [210, 60],
          [490, 80],
          [140, 290],
          [385, 240],
          [280, 280],
          [525, 180],
          [105, 100]
        ]"
        :key="i"
        :transform="'translate(' + point + ')'"
      >
        <path d="M-4 0h8M0 -4v8" stroke="#c2ffdf" />
      </g>
    </g>
    <ellipse cx="300" cy="167" rx="156" ry="137" fill="url(#softGlow)" />
    <g stroke="#74bd9b" stroke-width="1.25" stroke-linejoin="round">
      <path d="M104 180H480" stroke-dasharray="4 5" opacity=".6" />
      <path
        d="M105 180l70-40q6-3.5 12 0l85 48m56 0 85-48q6-3.5 12 0l70 40M105 180l70 40q6 3.5 12 0l85-48m56 0 85 48q6 3.5 12 0l70-40"
      />
      <path
        d="M105 180l70-40q6-3.5 12 0l85 48m56 0 85-48q6-3.5 12 0l70 40M105 180l70 40q6 3.5 12 0l85-48m56 0 85 48q6 3.5 12 0l70-40"
        stroke="#9fffda"
        stroke-width="2.5"
        stroke-dasharray="13 180"
        class="pulse"
      />
    </g>
    <g transform="translate(97 165)">
      <use href="#pad" y="13" />
      <use href="#pad" y="-3" />
      <use href="#pad" y="-19" />
      <path
        d="m-31-20 31-18m-22 24 39-22m-29 28 40-22m-29 28 22-13"
        stroke="#adf1d3"
        stroke-width="3"
        stroke-linecap="round"
      />
    </g>
    <g transform="translate(300 163) scale(1.22)">
      <use href="#pad" y="10" />
      <use href="#pad" y="3" />
      <path d="M-65 -13V0q0 4 6 7l50 28q9 5 18 0l50-28q6-3 6-7v-13" stroke="#baffdf" fill="#2a836d" />
      <path
        d="M-59 -7 -10 -35 Q0 -41 10 -35 L59 -7 Q71 0 59 7 L10 35 Q0 41 -10 35L-59 7Q-71 0 -59 -7Z"
        transform="translate(0 -13)"
        fill="url(#sel)"
        stroke="#ecfff7"
      />
      <path :d="context7LogoPath" transform="matrix(1.75 -1 1.75 1 -49 -13)" fill="#0a3328" />
    </g>
    <g transform="translate(503 165)">
      <use href="#pad" y="10" />
      <use href="#pad" y="-4" />
      <g :transform="editor ? 'translate(-34 -42) skewY(21)' : 'translate(-31 -45) skewY(21)'">
        <path d="M0 4q0-8 8-8h48q8 0 8 8v32q0 8-8 8H24L10 55V44H8q-8 0-8-8Z" fill="#0d231f" stroke="#72ad98" />
        <path d="M-5 7q0-8 8-8h48q8 0 8 8v32q0 8-8 8H19L5 58V47H3q-8 0-8-8Z" fill="url(#page)" stroke="url(#edge)" />
        <path v-if="editor" d="m9 14 9 9-9 9m18-1h16" stroke="#b3ffdc" stroke-width="3" />
        <path v-else d="M9 16h35M9 25h27M9 34h18" stroke="#b3ffdc" stroke-width="3" stroke-linecap="round" />
      </g>
    </g>
    <g fill="#adc2bb" font-size="13" text-anchor="middle" font-family="ui-monospace,monospace">
      <text x="97" y="263">Your docs</text>
      <text x="300" y="263" fill="#90f2be">Context7</text>
      <text x="503" y="263">{{ editor ? 'AI assistant' : 'DeSource Widget' }}</text>
    </g>
  </svg>
</template>
