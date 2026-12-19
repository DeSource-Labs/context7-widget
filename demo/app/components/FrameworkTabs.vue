<script setup lang="ts">
import { frameworkLogo, integrationStacks as stacks, type Stack } from '~/utils/snippets';

const stack = defineModel<Stack>({ required: true });
const buttons = useTemplateRef<HTMLButtonElement[]>('buttons');

function stepStack(event: KeyboardEvent, index: number) {
  const count = stacks.length;
  const destinations: Record<string, number> = {
    ArrowRight: (index + 1) % count,
    ArrowLeft: (index + count - 1) % count,
    Home: 0,
    End: count - 1
  };
  const next = destinations[event.key];
  if (next === undefined) return;
  event.preventDefault();
  stack.value = stacks[next]!;
  buttons.value?.[next]?.focus();
}
</script>

<template>
  <div class="tabs framework" role="group" aria-label="Integration">
    <button
      v-for="(item, index) in stacks"
      :key="item"
      ref="buttons"
      type="button"
      :data-framework="item"
      :title="item"
      :aria-label="item"
      :aria-pressed="stack === item"
      @click="stack = item"
      @keydown="stepStack($event, index)"
    >
      <img :src="frameworkLogo(item)" width="17" height="17" loading="lazy" alt="" />
      <span>{{ item }}</span>
    </button>
  </div>
</template>

<style scoped>
.framework {
  --focus-inset: 2px;
  container-type: inline-size;
  flex-wrap: nowrap;
  justify-content: space-between;
  gap: 0;
}

.framework button {
  flex: 1;
  min-height: 48px;
  font-size: clamp(13px, 2.4cqi, 14px);
  gap: clamp(5px, 1cqi, 8px);
}

.framework span {
  display: none;
}

.framework img {
  object-fit: contain;
  width: 20px;
  height: 20px;
}

@media (min-width: 831px) {
  @container (min-width: 500px) {
    .framework button {
      --focus-inset: -6px;
      flex: none;
    }
    .framework span {
      display: inline;
    }
    .framework img {
      width: 17px;
      height: 17px;
    }
  }
}
</style>
