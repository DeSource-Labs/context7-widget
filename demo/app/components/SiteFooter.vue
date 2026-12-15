<template>
  <footer class="base">
    <div class="frame">
      <a href="https://desourcelabs.com" target="_blank" rel="noopener noreferrer"
        ><img src="/logo/android-chrome-192x192.png" width="25" height="25" alt="" />DeSource Labs</a
      >
      <span>Open source · MIT</span>
      <a href="https://github.com/DeSource-Labs/context7-widget" target="_blank" rel="noopener noreferrer"
        >GitHub <SiteIcon name="out" :size="15"
      /></a>
      <button type="button" aria-label="Back to top" @click="backToTop">
        Back to top <SiteIcon name="up" :size="15" />
      </button>
    </div>
  </footer>
</template>

<script setup lang="ts">
function backToTop() {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
  document.querySelector<HTMLAnchorElement>('.word')?.focus({ preventScroll: true });
}
</script>
