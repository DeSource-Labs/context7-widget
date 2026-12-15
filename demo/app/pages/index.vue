<template>
  <main id="main" class="home">
    <SiteHero />
    <section class="compat" aria-label="Supported integrations">
      <div class="frame">
        <span class="microlabel">Works with</span>
        <NuxtLink
          v-for="item in stacks"
          :key="item"
          :to="{ path: '/docs', query: { framework: item.toLowerCase() } }"
          :title="'Install with ' + item"
          @click="stack = item"
        >
          <img :src="frameworkLogo(item)" width="24" height="24" alt="" />
          {{ item === 'Script' ? 'JavaScript' : item }}
        </NuxtLink>
      </div>
    </section>
    <section class="frame feature why">
      <div class="words">
        <div class="kicker"><span>01</span> Why Context7</div>
        <h2>One library.<br />Two ways to ask.</h2>
        <div class="switcher" role="group" aria-label="Where to use Context7">
          <button type="button" :aria-pressed="!editor" @click="editor = false">
            <SiteIcon name="panes" :size="17" /> On your site
          </button>
          <button type="button" :aria-pressed="editor" @click="editor = true">
            <SiteIcon name="terminal" :size="17" /> In your editor
          </button>
        </div>
        <div aria-live="polite">
          <template v-if="editor">
            <p>
              Connect Context7 to your coding assistant. Ask it to check the docs for the library version you use before
              it writes code.
            </p>
            <NuxtLink class="textlink" to="/docs/assistant"
              >Set up your coding assistant <SiteIcon name="arrow" :size="17"
            /></NuxtLink>
          </template>
          <template v-else>
            <p>
              Context7 searches your library’s documentation and writes an answer. The DeSource widget shows it beside
              the page your visitor is reading.
            </p>
            <NuxtLink class="textlink" to="/docs/context7"
              >Connect your library <SiteIcon name="arrow" :size="17"
            /></NuxtLink>
          </template>
        </div>
      </div>
      <ContextDiagram :editor="editor" />
    </section>
    <div class="seam"></div>
    <WidgetComparison />
    <div class="seam"></div>
    <section class="frame installation">
      <div class="words">
        <div class="kicker"><span>03</span> Installation</div>
        <h2>Bring it to your site.</h2>
        <p>
          Choose your stack. If you already use the Context7 script, change the script URL and keep your library ID.
        </p>
        <NuxtLink class="textlink" to="/docs">Read the setup guide <SiteIcon name="arrow" :size="17" /></NuxtLink>
      </div>
      <div class="instbox">
        <div class="tabs" role="group" aria-label="Choose an integration">
          <button v-for="item in stacks" :key="item" type="button" :aria-pressed="item === stack" @click="stack = item">
            {{ item }}
          </button>
        </div>
        <CodeBlock v-if="quick.command" :source="quick.command" shell />
        <CodeBlock v-else :source="quick.code" :label="quick.file" />
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { frameworkLogo, snippetFor } from '~/utils/snippets';
const { stack, stacks } = useIntegrations();
const editor = ref(false);
const quick = computed(() => snippetFor(stack.value, { theme: '', preset: '', color: '' }));
</script>
