<script setup lang="ts">
const ping = ref(0);
</script>

<template>
  <div class="contact">
    <div class="astronaut">
      <img src="/img/astronaut.webp" alt="" width="1254" height="1254" fetchpriority="high" />
      <span class="beacon" aria-hidden="true" />
      <svg v-if="ping" :key="ping" class="signal-path" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path d="M50 110C132 107 133 -9 70 6" stroke="currentColor" pathLength="1" />
        <circle cx="70" cy="6" r="4" stroke="currentColor" />
      </svg>
      <output>
        <span v-if="ping" :key="ping" class="reply">
          Pong!
          <svg viewBox="0 0 11 9" width="16" fill="currentColor" aria-hidden="true">
            <path d="M1 0h3v1h1v1h1V1h1V0h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V4H0V1h1z" />
          </svg>
        </span>
      </output>
    </div>
    <button type="button" @click="ping++">
      <svg
        viewBox="0 0 24 24"
        width="19"
        height="19"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4 0a6 6 0 0 0 0-8.4" />
        <path d="M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14" />
      </svg>
      Send a ping
    </button>
  </div>
</template>

<style scoped>
.contact {
  text-align: center;
}
.astronaut {
  position: relative;
}
img {
  width: 100%;
  height: auto;
}
.beacon {
  position: absolute;
  left: 70%;
  top: 6%;
  width: 3%;
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  background: var(--mint);
  box-shadow:
    0 0 12px 4px #67ffc4,
    0 0 36px 16px #29ffab88;
}
.signal-path {
  position: absolute;
  inset: 0;
  width: 100%;
  overflow: visible;
  pointer-events: none;
  color: var(--mint);
  filter: drop-shadow(0 0 4px #66ffb7);
}
.signal-path path {
  stroke-width: 0.7;
  stroke-linecap: round;
  stroke-dasharray: 0.18 1.2;
  stroke-dashoffset: 0.18;
  opacity: 0;
}
.signal-path circle {
  opacity: 0;
  transform-origin: 70% 6%;
}
.reply {
  position: absolute;
  top: 11%;
  right: 91%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0.6em 0.9em;
  border-radius: 1em 1em 0.2em 1em;
  background: var(--mint);
  color: #062119;
  font-weight: 650;
  font-size: clamp(14px, 1.6vw, 22px);
  box-shadow: 0 6px 36px #36ffb039;
  transform-origin: bottom right;
}
@container viewport (width < 550px) {
  .reply {
    top: -3%;
    right: 83%;
    padding: 0.55em 0.75em;
    font-size: 13px;
  }
}
button {
  position: relative;
  margin-top: clamp(14px, var(--vh) * 3, 32px);
  min-height: 44px;
  font-size: 14px;
  font-weight: 550;
  padding: 0 16px;
  background: #061510cc;
  backdrop-filter: blur(10px);
  color: var(--mint);
  border: 1px solid #86f8bc80;
  border-radius: 30px;
}
button:is(:hover, :focus-visible) {
  background: #143526;
  border-color: var(--mint);
}
@media (prefers-reduced-motion: no-preference) {
  .astronaut {
    animation: drift 4.8s ease-in-out infinite alternate;
  }
  .beacon {
    animation: blink 3s ease-out infinite;
  }
  .signal-path path {
    animation: transmit 900ms ease-in-out;
  }
  .signal-path circle {
    animation: receive 1s ease-out 800ms;
  }
  .reply {
    animation: answer 420ms 1s backwards;
  }
  button:is(:hover, :focus-visible) path {
    transform-origin: center;
    animation: broadcast 1.3s ease-out infinite;
  }
  button path:last-child {
    animation-delay: 150ms;
  }
}
@keyframes drift {
  from {
    transform: translateY(-2%) rotate(-3deg);
  }
  to {
    transform: translateY(2%) rotate(3deg);
  }
}
@keyframes blink {
  0%,
  30%,
  100% {
    opacity: 0.35;
  }
  10% {
    opacity: 1;
  }
}
@keyframes broadcast {
  50% {
    transform: scale(1.15);
    opacity: 0.3;
  }
}
@keyframes transmit {
  10%,
  85% {
    opacity: 1;
  }
  to {
    stroke-dashoffset: -1;
    opacity: 0;
  }
}
@keyframes receive {
  from {
    transform: scale(0.3);
    opacity: 1;
  }
  to {
    transform: scale(5);
    opacity: 0;
    stroke-width: 0;
  }
}
@keyframes answer {
  from {
    opacity: 0;
    transform: scale(0.3);
  }
  70% {
    transform: scale(1.08);
  }
}
</style>
