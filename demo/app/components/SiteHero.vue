<template>
  <section ref="hero" class="hero" :class="{ 'chat-closed': !chatOpen }">
    <div v-if="motionAllowed" class="tunnel" aria-hidden="true">
      <LazyGridScan v-bind="grid" />
    </div>
    <div class="shade"></div>
    <div class="frame herogrid">
      <div class="intro">
        <div class="kicker">AI docs chat by DeSource Labs</div>
        <h1>Go straight to<br /><em>the source.</em></h1>
        <p>
          The DeSource Context7 Widget adds AI chat to your site. Context7 answers from your docs. Use your own colors
          and help button.
        </p>
        <div id="hero-actions" class="actions">
          <NuxtLink class="btn primary" to="/docs">Get started <SiteIcon name="arrow" :size="18" /></NuxtLink
          ><NuxtLink class="btn secondary" to="/playground"
            ><SiteIcon name="lab" :size="19" /> Open playground</NuxtLink
          >
        </div>
      </div>
      <div class="stage">
        <div class="floating">
          <!-- Move the same widget so reopening keeps the conversation and draft. -->
          <Teleport to="#hero-actions" :disabled="chatOpen">
            <WidgetPreview @update:open="chatOpen = $event" />
          </Teleport>
        </div>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
useHead({ link: [{ rel: 'preload', as: 'image', href: '/img/grid.webp', fetchpriority: 'high' }] });

const hero = useTemplateRef('hero');
const chatOpen = ref(true);

watch(
  chatOpen,
  (open) => {
    const target = hero.value?.querySelector<HTMLElement>(open ? 'dialog' : '[part="launcher"]');
    target?.focus({ preventScroll: true });
    hero.value?.querySelector(open ? '.stage' : '.intro')?.scrollIntoView({ block: 'nearest' });
  },
  { flush: 'post' }
);

const grid = {
  bloomIntensity: 0.34,
  bloomSmoothing: 0.32,
  bloomThreshold: 0.04,
  chromaticAberration: 0.0018,
  gridScale: 0.085,
  lineJitter: 0.05,
  lineStyle: 'solid',
  lineThickness: 1.25,
  linesColor: '#265746',
  noiseIntensity: 0.012,
  scanColor: '#7cffb2',
  scanDelay: 0.9,
  scanDirection: 'pingpong',
  scanDuration: 2.8,
  scanGlow: 0.92,
  scanOnClick: true,
  scanOpacity: 0.76,
  scanPhaseTaper: 0.32,
  scanSoftness: 1.45,
  sensitivity: 0.48
} as const;
const motionAllowed = ref(false);
let stopMotionListener: (() => void) | undefined;
onMounted(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncMotion = () => {
    motionAllowed.value = !preference.matches;
  };
  onNuxtReady(syncMotion);
  preference.addEventListener('change', syncMotion);
  stopMotionListener = () => preference.removeEventListener('change', syncMotion);
});
onBeforeUnmount(() => stopMotionListener?.());

onErrorCaptured((error) => {
  if (/WebGL/.test(error.message)) {
    motionAllowed.value = false;
    return false;
  }
});
</script>
