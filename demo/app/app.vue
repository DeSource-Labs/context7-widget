<template>
  <NuxtRouteAnnouncer />
  <template v-if="!livePreview">
    <a class="skip" href="#main">Skip to content</a>
    <SiteHeader />
  </template>
  <NuxtPage />
  <SiteFooter v-if="route.path === '/'" />
  <DocsChat v-if="!livePreview" />
</template>

<script setup lang="ts">
const route = useRoute();
const livePreview = computed(() => route.path.replace(/\/$/, '') === '/live');
</script>
