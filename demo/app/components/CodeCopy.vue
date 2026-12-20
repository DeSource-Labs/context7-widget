<script setup lang="ts">
const props = defineProps<{ label?: string; source: string }>();
const { copiedKey, copy } = useCopy();
const done = computed(() => copiedKey.value === props.source);
const copyLabel = computed(() => (done.value ? 'Copied' : 'Copy ' + (props.label || 'code')));
</script>

<template>
  <button class="iconbtn copy" type="button" :title="copyLabel" :aria-label="copyLabel" @click="copy(source, source)">
    <output v-if="done">Copied</output><SiteIcon :name="done ? 'check' : 'copy'" :size="15" />
  </button>
</template>
