<template>
  <div class="block" :class="{ numbered }">
    <div v-if="label" class="blockbar">
      <span><i v-if="numbered" aria-hidden="true"></i>{{ label }}</span>
    </div>
    <CodeCopy :source="source" :label="label" />
    <pre><code><span v-for="(line,index) in syntax" :key="index" class="line"><b v-if="numbered" aria-hidden="true">{{index+1}}</b><span v-for="(part,position) in line" :key="position" :class="part.type">{{part.text}}</span></span></code></pre>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ label?: string; source: string; numbered?: boolean }>();

// Keep arbitrary values in code samples as escaped text, including HTML and script tags.
const tokens = /"[^"]*"|'[^']*'|\/\/.*|[\w$-]+|[^\w"'/$-]+|./g;
function classify(text: string, line: string) {
  if (/^["']/.test(text)) return 'str';
  if (text.startsWith('//')) return 'comment';
  if (/^(const|let|as|import|export|from|return|default|function|class|await|async)$/.test(text)) return 'key';
  if (/^[A-Z]|^(script|template|list|defineNuxtConfig|mountContext7Widget|button)$/.test(text)) return 'func';
  if (/^[\w$-]+$/.test(text) && (line.includes(text + ':') || line.includes(text + '='))) return 'attr';
  if (/^\d+$/.test(text)) return 'num';
  return '';
}

const syntax = computed(() =>
  props.source
    .split('\n')
    .map((line) => (line.match(tokens) || []).map((text) => ({ text, type: classify(text, line) })))
);
</script>
