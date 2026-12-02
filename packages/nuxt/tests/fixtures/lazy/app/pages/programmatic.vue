<script setup lang="ts">
const docs = useContext7Widget({ autoMount: true });
</script>

<template>
  <main><button type="button" @click="docs.open()">Open programmatic widget</button></main>
</template>
