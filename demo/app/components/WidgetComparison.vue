<template>
  <section id="how-it-works" class="comparison-section" aria-labelledby="comparison-title">
    <div id="comparison" class="comparison">
      <div class="section-heading">
        <p class="eyebrow">DeSource Context7 Widget</p>
        <h2 id="comparison-title">Same reply, different controls.</h2>
        <p>
          Copy a code block, retry a question or stop a reply midstream. Choose an integration to see which actions
          passed and how the open chat scored for accessibility.
        </p>
      </div>

      <div class="comparison__layout">
        <figure>
          <a href="/comparison.png" aria-label="See the official and enhanced widgets at full size">
            <span v-for="side in ['official', 'enhanced']" :key="side">
              <img src="/comparison.png" alt="" width="880" height="646" loading="lazy" />
            </span>
          </a>
          <figcaption>
            The enhanced widget keeps the indentation and adds separate buttons for copying the snippet and the full
            answer. This example pairs the Glass preset with the dark theme. Choose from six presets and use a light,
            dark or automatic theme.
          </figcaption>
        </figure>

        <div>
          <label class="comparison__select">
            Integration
            <select v-model="selected">
              <option v-for="item in options" :key="item.client" :value="item.client">{{ item.label }}</option>
            </select>
          </label>
          <label class="comparison__toggle">
            <input v-model="deferred" type="checkbox" />
            Load the enhanced widget on first click
          </label>
          <table aria-live="polite">
            <thead>
              <tr>
                <th scope="col">Reader actions</th>
                <th scope="col">Official</th>
                <th scope="col">Enhanced</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(check, index) in data.checks" :key="check">
                <th scope="row">{{ check }}</th>
                <td
                  v-for="row in pair"
                  :key="row.client"
                  :aria-label="row.checks[index] ? 'Passed' : 'Unavailable or failed'"
                >
                  {{ row.checks[index] ? '✓' : '—' }}
                </td>
              </tr>
            </tbody>
            <tbody>
              <tr>
                <th scope="row">CPU time per reply</th>
                <td v-for="row in pair" :key="row.client">{{ row.answer.toFixed(2) }} ms</td>
              </tr>
              <tr>
                <th scope="row">Lighthouse performance</th>
                <td v-for="row in pair" :key="row.client">{{ row.scores[0] }}/100</td>
              </tr>
              <tr>
                <th scope="row">Accessibility with chat open</th>
                <td v-for="row in pair" :key="row.client">{{ row.open?.score }}/100</td>
              </tr>
            </tbody>
          </table>
          <p class="comparison__result">
            <output>
              The enhanced widget used <strong>{{ current.change }} CPU time</strong> to display the same streamed
              reply.
            </output>
          </p>
          <p v-if="deferred">
            The official script loads at startup in this test. The enhanced widget loads when the reader presses
            <a :href="guide">your help button</a>.
          </p>
          <p v-else>Use your own help button to <a :href="guide">load chat on first click</a>.</p>
          <details>
            <summary>Mobile Lighthouse scores</summary>
            <table>
              <thead>
                <tr>
                  <th scope="col">Metric</th>
                  <th scope="col">No chat</th>
                  <th scope="col">Official</th>
                  <th scope="col">Enhanced</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(metric, index) in metrics" :key="metric">
                  <th scope="row">{{ metric }}</th>
                  <td v-for="row in [baseline, ...pair]" :key="row.client">
                    {{ [...row.scores, row.open?.score][index] ?? '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
            <p>
              “No chat” is the same page without a widget. Lighthouse skips the official widget’s closed shadow root at
              startup. For the open chat test, we expose those controls to the scanner and show the same answer in both
              widgets.
            </p>
            <p v-for="row in pair" :key="row.client">
              <strong>{{ row.client === 'official' ? 'Official' : 'Enhanced' }} with chat open</strong> ·
              {{ row.open?.issues.join(' ') || 'No automated checks failed.' }}
            </p>
          </details>
        </div>
      </div>

      <p class="comparison__method">
        Both widgets opened from the keyboard and answered a question. A dash means the extra action failed or was
        unavailable. CPU times are medians of {{ data.rounds }} runs on {{ data.date }} using default styles. Both
        widgets received the same 200-part mock reply after chat opened.
        <a href="https://github.com/DeSource-Labs/context7-widget/blob/main/COMPARISON.md">
          Compare all integrations and see the test method
        </a>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import data from '~/utils/comparison.json';

const metrics = ['Performance', 'Accessibility at startup', 'Best practices', 'SEO', 'Accessibility with chat open'];
const options = data.rows.filter(
  (row) => !['baseline', 'official'].includes(row.client) && !row.client.endsWith('deferred')
);
const selected = ref('script');
const deferred = ref(false);
const current = computed(() => {
  const lazy = selected.value === 'script' ? 'deferred' : selected.value + '-deferred';
  return data.rows.find((row) => row.client === (deferred.value ? lazy : selected.value))!;
});
const guide = computed(() => {
  if (current.value.host !== 'html') return `/examples?framework=${current.value.host}#load-on-first-interaction`;
  const entry = selected.value === 'script' ? 'script' : 'typescript-package';
  return `https://github.com/DeSource-Labs/context7-widget/blob/main/docs/INTEGRATION.md#load-the-${entry}-on-the-first-click`;
});
const baseline = computed(() => data.rows.find((row) => row.client === 'baseline' && row.host === current.value.host)!);
const pair = computed(() => [
  data.rows.find((row) => row.client === 'official' && row.host === current.value.host)!,
  current.value
]);
</script>
