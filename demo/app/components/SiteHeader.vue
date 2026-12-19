<template>
  <header class="topbar" :class="{ filled: scrolled || route.path !== '/' || menu }" @keydown.esc="closeMenu">
    <div class="barinner">
      <NuxtLink class="word" to="/" aria-label="Context7 Widget home" @click="menu = false">
        <img src="/logo/android-chrome-192x192.png" alt="" width="33" height="33" />
        <strong>Context7 <span>Widget</span></strong>
      </NuxtLink>
      <nav id="navigation" ref="navigation" aria-label="Main navigation" :class="{ open: menu }">
        <NuxtLink
          v-for="link in links"
          :key="link.path"
          :to="link.path"
          :aria-current="active(link.path) ? 'page' : undefined"
          @click="menu = false"
          >{{ link.label }}</NuxtLink
        >
        <a class="mobgh" :href="github" target="_blank" rel="noopener noreferrer"
          >GitHub <SiteIcon name="out" :size="14"
        /></a>
      </nav>
      <div class="navtools">
        <a class="gh" :href="github" target="_blank" rel="noopener noreferrer"
          ><SiteIcon name="github" :size="19" /> GitHub <SiteIcon name="out" :size="13"
        /></a>
        <i aria-hidden="true"></i>
        <button
          id="help"
          type="button"
          class="ask"
          aria-haspopup="dialog"
          :aria-keyshortcuts="active('/docs') ? undefined : '/'"
          :aria-expanded="chatOpen"
          @click="menu = false"
        >
          <SiteIcon name="ask" :size="17" /> Ask AI
        </button>
        <button
          ref="toggle"
          type="button"
          class="iconbtn burger"
          aria-label="Toggle navigation"
          aria-controls="navigation"
          :aria-expanded="menu"
          @click="toggleMenu"
        >
          <SiteIcon :name="menu ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const links = [
  { path: '/', label: 'Overview' },
  { path: '/playground', label: 'Playground' },
  { path: '/docs', label: 'Docs' }
];
const github = 'https://github.com/DeSource-Labs/context7-widget';
const route = useRoute();
const error = useError();
const chatOpen = useDocsChat();
const scrolled = ref(false);
const menu = ref(false);
const toggle = useTemplateRef<HTMLButtonElement>('toggle');
const navigation = useTemplateRef('navigation');

function active(path: string) {
  if (error.value) return false;
  return path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(path + '/');
}
function toggleMenu() {
  menu.value = !menu.value;
  if (menu.value) nextTick(() => navigation.value?.querySelector('a')?.focus());
}
function closeMenu() {
  if (!menu.value) return;
  menu.value = false;
  toggle.value?.focus();
}
function checkScroll() {
  scrolled.value = window.scrollY > 30;
}
function handleOutside(event: Event) {
  if (menu.value && event.target instanceof Element && !event.target.closest('.topbar')) menu.value = false;
}
function openChat(event: KeyboardEvent) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (active('/docs') || chatOpen.value) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], dialog'))
    return;
  event.preventDefault();
  menu.value = false;
  chatOpen.value = true;
}

onMounted(() => {
  checkScroll();
  window.addEventListener('scroll', checkScroll, { passive: true });
  document.addEventListener('pointerdown', handleOutside);
  document.addEventListener('focusin', handleOutside);
  document.addEventListener('keydown', openChat);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', checkScroll);
  document.removeEventListener('pointerdown', handleOutside);
  document.removeEventListener('focusin', handleOutside);
  document.removeEventListener('keydown', openChat);
});
</script>
