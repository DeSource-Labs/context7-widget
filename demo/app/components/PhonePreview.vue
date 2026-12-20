<script setup lang="ts">
const { url, landscape } = defineProps<{ url: string; landscape: boolean }>();
const viewport = useTemplateRef<HTMLIFrameElement>('viewport');
const space = useTemplateRef<HTMLElement>('space');
const device = useTemplateRef<HTMLElement>('device');
const scale = ref(1);
const ready = ref(false);
let observer: ResizeObserver | undefined;

// Scale the hardware frame only. The widget sees the unscaled CSS viewport.
function fit() {
  const box = space.value;
  const phone = device.value;
  if (!box || !phone?.offsetWidth) return;
  scale.value = Math.min(1, box.clientWidth / phone.offsetWidth, box.clientHeight / phone.offsetHeight);
}

function update() {
  viewport.value?.contentWindow?.postMessage(url, window.location.origin);
}

function onReady(event: MessageEvent) {
  if (event.source !== viewport.value?.contentWindow || event.origin !== window.location.origin) return;
  if (event.data !== 'preview-ready') return;
  ready.value = true;
  update();
}

watch(() => url, update);
onMounted(() => {
  window.addEventListener('message', onReady);
  observer = new ResizeObserver(fit);
  observer.observe(space.value!);
  observer.observe(device.value!);
  fit();
});
onBeforeUnmount(() => {
  observer?.disconnect();
  window.removeEventListener('message', onReady);
});
</script>

<template>
  <div ref="space" class="phone-space">
    <div ref="device" class="device" :class="{ landscape }" :style="{ transform: 'scale(' + scale + ')' }">
      <div class="status" aria-hidden="true">
        <span>9:41</span>
        <i></i>
        <svg width="53" height="12" viewBox="0 0 53 12" fill="currentColor">
          <path
            d="M0 11V8h2v3zm4 0V6h2v5zm4 0V4h2v7zm4 0V1h2v10zM17 4a10 10 0 0 1 14 0l-1.5 1.5a8 8 0 0 0-11 0zm3 3a6 6 0 0 1 8 0l-1.5 1.5a4 4 0 0 0-5 0zm2.5 2.5a2 2 0 0 1 3 0L24 11z"
          />
          <rect x="34" y="2" width="16" height="8" fill="none" stroke="currentColor" rx="2" />
          <rect x="35.5" y="3.5" width="13" height="5" rx="1" />
          <path d="M51 4v4q3-2 0-4" />
        </svg>
      </div>
      <iframe
        ref="viewport"
        src="/live"
        data-phone-preview
        title="Interactive mobile widget"
        :width="landscape ? 636 : 320"
        :height="landscape ? 320 : 636"
        :class="{ ready }"
      />
      <div class="home-bar" aria-hidden="true"></div>
    </div>
  </div>
  <span class="legend">{{ landscape ? '636 × 320' : '320 × 636' }} px</span>
</template>

<style scoped>
.phone-space {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  place-items: center;
}
.device {
  position: relative;
  width: max-content;
  background: #060808;
  border: 8px solid #060808;
  color: #f4f7f6;
  border-radius: 40px;
  box-shadow:
    0 0 0 1px #555e5d,
    0 0 0 3px #1c2223,
    0 0 0 4px #88918f,
    0 18px 50px #0006;
}
.bright .device {
  color-scheme: light;
}
.bright .status {
  background: #e5ebe9;
  color: #16221e;
}
.device::before,
.device::after {
  content: '';
  position: absolute;
  background: #606865;
  height: 62px;
  width: 3px;
  border-radius: 2px;
  top: 25%;
  right: -14px;
}
.device::before {
  top: 17%;
  left: -14px;
  height: 42px;
  box-shadow: 0 50px #606865;
}
.status {
  border-radius: 32px 32px 0 0;
  background: var(--bg);
  display: flex;
  height: 32px;
  align-items: center;
  justify-content: space-between;
  padding: 0 21px;
  font-weight: 650;
  font-size: 13px;
}
.status i {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  background: #000;
  width: 80px;
  height: 20px;
  border-radius: 16px;
}
iframe {
  display: block;
  border: 0;
  border-radius: 0 0 32px 32px;
  visibility: hidden;
}
.ready {
  visibility: visible;
}
.home-bar {
  position: absolute;
  inset: auto 0 0;
  height: 13px;
  display: grid;
  place-items: center;
  pointer-events: none;
  mix-blend-mode: difference;
}
.home-bar::after {
  content: '';
  width: 100px;
  height: 4px;
  background: white;
  border-radius: 2px;
}
.landscape iframe {
  border-radius: 32px;
}
.landscape::before,
.landscape::after,
.landscape .status {
  display: none;
}
</style>
