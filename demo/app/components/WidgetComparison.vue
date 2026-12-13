<template>
  <section id="how-it-works" class="comparison-section" aria-labelledby="comparison-title">
    <div id="comparison" class="comparison">
      <div class="section-heading">
        <p class="eyebrow">Official Context7 vs DeSource</p>
        <h2 id="comparison-title">Same reply, different controls.</h2>
        <p>
          Context7 handles the answers. Choose an integration to compare what readers can do and what the browser
          downloads on the same page.
        </p>
      </div>

      <div class="comparison__layout">
        <figure>
          <a href="/comparison.png" aria-label="Open the full comparison screenshot">
            <span v-for="side in ['official', 'desource']" :key="side">
              <img src="/comparison.png" alt="" width="880" height="622" loading="lazy" />
            </span>
          </a>
          <figcaption>
            The official script collapses the code onto fewer lines. Our dark Glass preset keeps the indentation and
            adds separate buttons for copying the snippet and the full answer.
          </figcaption>
        </figure>

        <div>
          <label class="comparison__select">
            Compare with
            <select v-model="selected">
              <option v-for="item in options" :key="item.client" :value="item.client">{{ item.label }}</option>
            </select>
          </label>
          <label class="comparison__toggle">
            <input v-model="deferred" type="checkbox" />
            Load DeSource on first click
          </label>
          <table aria-live="polite">
            <thead>
              <tr>
                <th scope="col">Reader actions</th>
                <th scope="col">Official</th>
                <th scope="col">DeSource</th>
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
                <th scope="row">Added at load, gzip</th>
                <td v-for="row in pair" :key="row.client">{{ row.added }} KiB</td>
              </tr>
              <tr>
                <th scope="row">Downloaded on first open</th>
                <td v-for="row in pair" :key="row.client">{{ row.onOpen }} KiB</td>
              </tr>
              <tr>
                <th scope="row">Page startup CPU</th>
                <td v-for="row in pair" :key="row.client">{{ row.startup }} ms</td>
              </tr>
              <tr>
                <th scope="row">Reply CPU</th>
                <td v-for="row in pair" :key="row.client">{{ row.answer }} ms</td>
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
          <p aria-live="polite">
            <strong>New startup findings for {{ current.label }}</strong> ·
            {{ current.introduced.join('. ') || 'None' }}
          </p>
          <p v-if="current.host === 'angular'">
            Lighthouse estimates unused JavaScript for the whole file.
            {{
              deferred
                ? 'The flagged chunk contains Angular and RxJS. Chat loads separately.'
                : 'The flagged file combines Angular and the widget.'
            }}
          </p>
          <p v-if="current.host === 'html' && !deferred">
            Both scripts get a cache warning because the test server caches assets for one hour.
          </p>
          <p v-if="deferred">
            The official script still loads at startup. DeSource waits for the click to download chat, so the first open
            depends on the connection. <a :href="guide">See the installation example</a>.
          </p>
          <p v-else>
            Toggle first-click loading to compare the initial download and the first open.
            <a :href="guide">See the installation example</a>.
          </p>
          <details>
            <summary>Mobile Lighthouse scores and findings</summary>
            <table>
              <thead>
                <tr>
                  <th scope="col">Metric</th>
                  <th scope="col">Base</th>
                  <th scope="col">Official</th>
                  <th scope="col">DeSource</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(metric, index) in metrics" :key="metric">
                  <th scope="row">{{ metric }}</th>
                  <td v-for="row in [baseline, ...pair]" :key="row.client">
                    {{ [...row.scores, row.lcp, row.tbt, row.cls, row.applicable, row.open?.applicable][index] ?? '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
            <p>
              Base is the same page without chat. We compare audit IDs with that page, even when byte estimates change.
            </p>
            <p><strong>Already on this host</strong> · {{ baseline.inherited.join('. ') || 'None' }}</p>
            <div v-for="row in pair" :key="row.client">
              <p>
                <strong>{{ row.label }} at startup</strong>
              </p>
              <ul>
                <li>New findings · {{ row.introduced.join('. ') || 'None' }}</li>
                <li v-if="row.inherited.length">Existing findings · {{ row.inherited.join('. ') }}</li>
              </ul>
            </div>
            <p>
              Lighthouse skips controls inside the official widget’s closed shadow root at startup. For the open chat
              test, we expose those controls to the scanner and show the same answer in both widgets.
            </p>
            <p v-for="row in pair" :key="row.client">
              <strong>{{ row.label }} with chat open</strong> ·
              {{ row.open?.issues.join(' ') || 'No automated checks failed.' }}
            </p>
            <p><strong>Timing observations</strong></p>
            <p>Long tasks, potential input delay and memory pressure can vary between runs.</p>
            <ul>
              <li v-for="row in [baseline, ...pair]" :key="row.client">
                {{ row.label }} · {{ row.observations.join('. ') || 'None' }}
              </li>
            </ul>
            <template v-if="data.common.length">
              <p><strong>Shared by all test pages, including those without chat</strong></p>
              <ul>
                <li v-for="issue in data.common" :key="issue">{{ issue }}</li>
              </ul>
            </template>
          </details>
        </div>
      </div>

      <p class="comparison__method">
        Both widgets opened from the keyboard and answered a question. A dash means the extra action failed or was
        unavailable. Measured {{ data.date }} using default styles. Gzip counts the extra page bytes over the same host
        without chat. CPU times are medians of {{ data.rounds }} Chromium runs with a mock reply sent in 200 pieces.
        Lighthouse {{ data.lighthouse }} tests mobile startup and checks accessibility again with chat open.
        <a href="https://github.com/DeSource-Labs/context7-widget/blob/main/COMPARISON.md">
          View the full report and test method
        </a>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import data from '~/utils/comparison.json';

const metrics = [
  'Performance',
  'Accessibility at startup',
  'Best practices',
  'SEO',
  'LCP (ms)',
  'TBT (ms)',
  'CLS',
  'Accessibility checks at startup',
  'Checks with chat open'
];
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
