<template>
  <main id="main" class="home">
    <SiteHero />
    <section class="compat" aria-label="Supported integrations">
      <div class="frame">
        <span class="microlabel">Works with</span>
        <NuxtLink
          v-for="item in stacks"
          :key="item"
          :data-framework="item"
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
        <div class="kicker">Why Context7</div>
        <h2>One library.<br />Two ways to ask.</h2>
        <div class="switcher" role="group" aria-label="Where to use Context7">
          <button type="button" :aria-pressed="!editor" @click="editor = false">
            <SiteIcon name="panes" :size="17" /> On your site
          </button>
          <button type="button" :aria-pressed="editor" @click="editor = true">
            <SiteIcon name="terminal" :size="17" /> In your editor
          </button>
        </div>
        <div class="variants" aria-live="polite">
          <div :inert="!editor">
            <p>
              Connect Context7 to your coding assistant. Ask it to check the docs for the library version you use before
              it writes code.
            </p>
            <NuxtLink class="textlink" to="/docs/assistant"
              >Set up your coding assistant <SiteIcon name="arrow" :size="17"
            /></NuxtLink>
          </div>
          <div :inert="editor">
            <p>
              Context7 searches your library’s documentation and writes an answer. The DeSource widget shows it beside
              the page your visitor is reading.
            </p>
            <NuxtLink class="textlink" to="/docs/context7"
              >Connect your library <SiteIcon name="arrow" :size="17"
            /></NuxtLink>
          </div>
        </div>
      </div>
      <ContextDiagram :editor="editor" />
    </section>
    <div class="seam"></div>
    <WidgetComparison />
    <div class="seam"></div>
    <section id="installation" class="frame installation">
      <div class="words">
        <div class="kicker">Installation</div>
        <h2>Bring it to your site.</h2>
        <p>
          Choose your stack. If you already use the Context7 script, change the script URL and keep your library ID.
        </p>
        <NuxtLink class="textlink" :to="{ path: '/docs', query: { framework: stack.toLowerCase() } }">
          Read the setup guide <SiteIcon name="arrow" :size="17" />
        </NuxtLink>
      </div>
      <div class="instbox">
        <FrameworkTabs v-model="stack" />
        <div class="variants" aria-live="polite">
          <CodeBlock :inert="stack !== 'Script'" :source="script.code" :label="script.file" />
          <div v-if="quick.packageName">
            <InstallCommand :package-name="quick.packageName" />
            <p>{{ quick.caption }}</p>
          </div>
        </div>
      </div>
    </section>
    <div class="seam"></div>
    <section id="questions" class="frame feature questions" aria-labelledby="questions-title">
      <div class="words">
        <h2 id="questions-title">Common questions</h2>
        <NuxtLink class="textlink" to="/docs">Read the docs <SiteIcon name="arrow" /></NuxtLink>
      </div>
      <div>
        <details v-for="{ question, answer, link, label } in questions" :key="question">
          <summary>{{ question }} <SiteIcon name="down" /></summary>
          <p>{{ answer }}</p>
          <NuxtLink class="textlink" :to="link">{{ label }} <SiteIcon name="arrow" /></NuxtLink>
        </details>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { home } from '#shared/seo';
import { frameworkLogo, snippetFor } from '~/utils/snippets';

usePageSeo(home);

const { stack, stacks } = useIntegrations();
const editor = ref(false);
const script = snippetFor('Script', { theme: '', preset: '', color: '' });
const quick = computed(() => snippetFor(stack.value));

const questions = [
  {
    question: 'How does DeSource differ from the official Context7 widget?',
    answer:
      'Context7 still searches your docs and generates the answers. DeSource Labs maintains an independent, MIT-licensed interface with six presets, custom triggers and copy buttons for code and Markdown.',
    link: '/docs/upgrade',
    label: 'Switch from the official script'
  },
  {
    question: 'Can I use any library listed on Context7?',
    answer:
      'Website chat requires a library you’ve claimed. Enable chat in your library’s admin settings and add each domain where you plan to show the widget.',
    link: '/docs/context7',
    label: 'Set up your library'
  },
  {
    question: 'Where do visitors’ questions go?',
    answer:
      'The browser sends your library ID and the current conversation directly to Context7. The widget keeps the conversation in memory. DeSource Labs doesn’t proxy chat requests.',
    link: 'https://github.com/DeSource-Labs/context7-widget/blob/main/docs/INTEGRATION.md#data-flow-and-privacy',
    label: 'Review the data flow'
  },
  {
    question: 'Can I load chat only when someone clicks Help?',
    answer:
      'Yes. Keep your own help button on the page and load the widget on the first click. Leave it mounted when closed so readers can pick up the conversation.',
    link: '/docs/lazy',
    label: 'See lazy loading examples'
  },
  {
    question: 'Do I need the widget to use Context7 in my editor?',
    answer:
      'No. Connect your coding assistant to Context7 and ask it to look up a library by name or ID. The widget is for visitors to your website.',
    link: '/docs/assistant',
    label: 'Try a prompt'
  }
];
</script>
