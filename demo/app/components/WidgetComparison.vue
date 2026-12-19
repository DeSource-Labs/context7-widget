<template>
  <section id="comparison" class="frame feature comparison" aria-labelledby="comparison-title">
    <div class="testbench">
      <div class="switcher compact" role="group" aria-label="Compare widgets">
        <button type="button" :aria-pressed="!enhanced" @click="enhanced = false">Official</button>
        <button type="button" :aria-pressed="enhanced" @click="enhanced = true">DeSource</button>
      </div>
      <div class="sample" :class="{ vanilla: !enhanced }" aria-live="polite">
        <div class="sampleq">How do I fetch the second page?</div>
        <div class="samplea">
          Pass a page number to <code>list()</code>.
          <div class="variants">
            <CodeBlock :inert="!enhanced" :source="code" label="TypeScript" />
            <pre :inert="enhanced">{{ code.replace(/\s+/g, ' ') }}</pre>
          </div>
        </div>
      </div>
      <small>Sample reply · Same Markdown in both widgets</small>
    </div>
    <div class="words">
      <div class="kicker">The DeSource widget</div>
      <h2 id="comparison-title">Copy the code.<br />Keep the formatting.</h2>
      <p>
        Compare the same reply in both widgets. DeSource preserves indentation and lets readers copy just the code or
        the entire Markdown answer.
      </p>
      <NuxtLink class="textlink" to="/playground">Customize the widget <SiteIcon name="arrow" :size="17" /></NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
const enhanced = ref(true);
const code = 'const items = await sdk.list({\n  page: 2,\n  limit: 10\n})';
</script>
