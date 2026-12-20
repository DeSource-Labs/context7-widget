<script setup lang="ts">
const props = defineProps<{ packageName: string }>();
const commands = { npm: 'install', pnpm: 'add', bun: 'add', yarn: 'add' };
const manager = useState<keyof typeof commands>('install-manager', () => 'npm');
const verb = computed(() => commands[manager.value]);
const command = computed(() => `${manager.value} ${verb.value} ${props.packageName}`);
</script>

<template>
  <div class="block shell install">
    <label class="manager">
      <select v-model="manager" aria-label="Package manager">
        <option v-for="(_, name) in commands" :key="name" :value="name">{{ name }}</option>
      </select>
      <SiteIcon name="down" :size="14" />
    </label>
    <code
      ><span aria-hidden="true">{{ manager }}</span> {{ verb }} <span class="package">{{ packageName }}</span></code
    >
    <CodeCopy :source="command" label="install command" />
  </div>
</template>

<style scoped>
.install {
  container-type: inline-size;
  --picker-width: 72px;
  display: grid;
  padding: 11px;
}

.manager,
.install code {
  grid-area: 1 / 1;
  align-self: start;
}

.manager {
  position: relative;
  z-index: 1;
  width: var(--picker-width);
  color: var(--mint);
}

.manager select {
  width: 100%;
  height: 36px;
  appearance: none;
  cursor: pointer;
  font: 13px var(--mono);
  color: inherit;
  background: #86f8bc0d;
  padding: 0 23px 0 10px;
  border-radius: 6px;
  border: 1px solid #86f8bc2e;
}

.manager:hover {
  color: var(--title);
}

.manager option {
  background: var(--bg);
  color: var(--title);
}

.manager svg {
  position: absolute;
  right: 8px;
  top: 11px;
  pointer-events: none;
}

.install code {
  min-width: 0;
  line-height: 1.6;
  font-size: clamp(12px, 2.8cqi, 13.5px);
}

/* The picker covers the first word. Preserve it when manually copying the command. */
.install code [aria-hidden] {
  display: inline-block;
  line-height: 36px;
  width: var(--picker-width);
  opacity: 0;
}

.install .copy {
  top: 14px;
  right: 12px;
}

@media (pointer: coarse) {
  .manager select {
    font-size: 16px;
    padding-left: 7px;
  }
}

@container (max-width: 480px) {
  .install code {
    font-size: clamp(11px, 4.8cqi, 13px);
  }
  .package {
    display: inline-block;
    width: 100%;
    margin-top: 6px;
    overflow-wrap: anywhere;
  }
}
</style>
