<script setup lang="ts">
import type { NuxtError } from '#app';
import { siteName } from '#shared/seo';

const { error } = defineProps<{ error: NuxtError }>();
const received = Number(error.status ?? error.statusCode);
const status = Number.isInteger(received) && received >= 400 && received < 600 ? received : 500;
const canRetry = status === 408 || status === 429 || status >= 500;

function describeError() {
  switch (status) {
    case 404:
      return {
        title: 'Signal lost',
        detail: 'We couldn’t find that page. Check the address or head back to the docs.'
      };
    case 401:
    case 403:
      return {
        title: 'Access denied',
        detail: 'You don’t have access to this page. The widget documentation is open to everyone.'
      };
    case 429:
      return { title: 'Too many requests', detail: 'Please wait a moment before trying again.' };
    default:
      return canRetry
        ? { title: 'Page unavailable', detail: 'We couldn’t load this page. Try again in a moment.' }
        : { title: 'Request failed', detail: 'We couldn’t open this page. Check the address or browse the docs.' };
  }
}

const { title, detail } = describeError();
const label = status === 404 ? 'Page not found' : title;
useSeoMeta({ title: `${status} · ${label} · ${siteName}`, robots: 'noindex, nofollow' });
</script>

<template>
  <div class="error-page">
    <a class="skip" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main" class="frame">
      <div class="message">
        <div class="status" aria-hidden="true">
          <template v-if="status === 404">
            4
            <svg viewBox="-52 -52 104 104" fill="none" stroke="currentColor" stroke-width="1.4">
              <circle r="49" stroke-width="3" />
              <g transform="rotate(22)">
                <ellipse rx="20" ry="49" />
                <ellipse rx="38" ry="49" />
                <path d="M-49 0H49M-46-17Q0-8 46-17M-46 17Q0 8 46 17M-36-33Q0-21 36-33M-36 33Q0 21 36 33" />
              </g>
            </svg>
            4
          </template>
          <template v-else>{{ status }}</template>
        </div>
        <h1 :aria-label="`${status} · ${title}`">{{ title }}.</h1>
        <p>{{ detail }}</p>
        <div class="recovery">
          <button v-if="canRetry" type="button" class="btn primary" @click="reloadNuxtApp({ force: true })">
            <SiteIcon name="reset" /> Try again
          </button>
          <NuxtLink to="/" replace class="btn" :class="canRetry ? 'secondary' : 'primary'">
            <SiteIcon name="arrow" class="back" /> Back home
          </NuxtLink>
          <NuxtLink v-if="!canRetry" to="/docs" replace class="btn secondary">
            <SiteIcon name="book" /> Read the docs
          </NuxtLink>
        </div>
      </div>
      <LostSignal />
    </main>
    <DocsChat />
  </div>
</template>

<style scoped>
.error-page {
  overflow: clip;
  isolation: isolate;
  position: relative;
  background: #040807;
}
.error-page::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(90deg, #040908d9, #03090885 32%, transparent 65%),
    url('/img/orbit.webp') 83% center / cover;
}
.error-page::after {
  content: '';
  position: absolute;
  z-index: -1;
  top: 16%;
  left: 54%;
  width: 110px;
  height: 1px;
  background: linear-gradient(90deg, #c4ffe6, transparent);
  rotate: -26deg;
  opacity: 0;
  animation: meteor 9s 1s infinite;
}
@keyframes meteor {
  3% {
    opacity: 0.85;
  }
  12%,
  100% {
    translate: -32vw 16vw;
    opacity: 0;
  }
}
main {
  display: grid;
  grid-template-columns: 44% 56%;
  align-items: center;
  min-height: var(--vh-100);
  padding-block: calc(var(--bar) + 18px) 18px;
}
.message {
  z-index: 1;
  container-type: inline-size;
}
.status {
  display: flex;
  align-items: center;
  gap: 0.04em;
  color: var(--mint);
  font-weight: 600;
  font-size: clamp(64px, min(13vw, var(--vh) * 21), 180px);
  line-height: 1;
  margin-left: -0.035em;
}
.status svg {
  width: 0.74em;
  height: 0.74em;
  filter: drop-shadow(0 0 14px #76ffb43d);
}
h1 {
  font-size: min(10.4cqi, var(--vh) * 8.8);
  margin-block: 0.28em;
  text-wrap: balance;
}
p {
  max-width: 39ch;
  color: #c1cdca;
  font-size: clamp(16px, 1.4vw, 20px);
  line-height: 1.55;
  text-wrap: balance;
}
.recovery {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: clamp(18px, var(--vh) * 4, 36px);
}
.contact {
  justify-self: center;
  width: min(34vw, var(--vh) * 50, 510px);
}
.back {
  rotate: 180deg;
}
@container (max-width: 380px) {
  .recovery {
    gap: 10px;
  }
  .btn {
    font-size: 14px;
    min-height: 44px;
    gap: 7px;
    padding-inline: 12px;
  }
}
@container (max-width: 300px) {
  .btn {
    padding-inline: 9px;
  }
  .btn svg {
    display: none;
  }
}
@container viewport (max-height: 480px) {
  p {
    font-size: 14px;
    line-height: 1.4;
  }
  .recovery {
    margin-top: 15px;
  }
}
@container viewport (max-aspect-ratio: 1/1) or (width < 550px) {
  .error-page::before {
    bottom: 30%;
    background: url('/img/orbit.webp') 84% center / cover;
    mask-image: linear-gradient(black 58%, transparent);
  }
  main {
    grid-template-columns: 100%;
    align-content: center;
    text-align: center;
    gap: 12px;
    padding-top: calc(var(--bar) + 8px);
  }
  .contact {
    grid-row: 1;
    width: min(60vw, var(--vh) * 29, 380px);
  }
  .status,
  .recovery {
    justify-content: center;
  }
  .status {
    font-size: min(23vw, var(--vh) * 13, 136px);
    margin-left: 0;
  }
  h1 {
    font-size: min(10.6cqi, var(--vh) * 6, 62px);
  }
  p {
    margin-inline: auto;
  }
}
</style>
