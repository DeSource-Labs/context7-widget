# Context7 widget comparison

The official script and the DeSource integrations use Context7 for answers.
These tests replay the same response locally so differences come from the
browser and the integration. No request reaches Context7.

[![The same TypeScript example in the official script and the dark Glass preset](demo/public/comparison.png)](demo/public/comparison.png)

The screenshot uses the same greeting, question, answer and 400 × 540 px
panel. The right side uses the Glass preset, dark theme, a custom title and
two accent variables. All benchmarks use default styling.

<!-- comparison:start -->

Measured 2026-12-13 with Chromium 160.0.8195.19, Lighthouse 13.8.0 and Node v26.7.0 on Apple M1.
The [upstream snapshot](upstream/context7-widget.latest.js) has SHA-256 `45802c3c136d29070d5cfd86d5e06ac17fa9cf194425ed8ef4ad26d8e620c3f0`.

## What loads and what runs

Gzip sizes are in KiB. **Added** is the difference from the same host without chat.
**First open** counts assets requested after activating the launcher. **Total added**
includes both phases. CPU times are medians of 5 runs, in milliseconds.

| Host    | Integration         | Page  | Added | First open | Total added | Startup CPU | Reply CPU |
| ------- | ------------------- | ----- | ----- | ---------- | ----------- | ----------- | --------- |
| HTML    | No widget           | 0.24  | 0.00  | 0.00       | 0.00        | 9.89        | —         |
| HTML    | Official            | 7.32  | 7.08  | 0.00       | 7.08        | 20.71       | 82.99     |
| HTML    | DeSource script     | 21.11 | 20.87 | 0.00       | 20.87       | 21.79       | 52.2      |
| HTML    | Script on click     | 0.55  | 0.31  | 20.83      | 21.14       | 11.76       | 50.16     |
| HTML    | TypeScript          | 21.87 | 21.63 | 0.00       | 21.63       | 21.93       | 51.22     |
| HTML    | TypeScript on click | 0.50  | 0.25  | 22.20      | 22.45       | 12.17       | 46.66     |
| Angular | No widget           | 30.68 | 0.00  | 0.00       | 0.00        | 16.48       | —         |
| Angular | Official            | 37.75 | 7.07  | 0.00       | 7.07        | 25.64       | 83.45     |
| Angular | Component           | 69.57 | 38.89 | 0.00       | 38.89       | 30.58       | 63.51     |
| Angular | Angular on click    | 49.69 | 19.01 | 23.76      | 42.76       | 18.32       | 60.13     |
| React   | No widget           | 66.35 | 0.00  | 0.00       | 0.00        | 21.49       | —         |
| React   | Official            | 73.42 | 7.07  | 0.00       | 7.07        | 31.43       | 82.54     |
| React   | Component           | 86.78 | 20.43 | 0.00       | 20.43       | 34.8        | 67.56     |
| React   | React on click      | 67.30 | 0.95  | 20.88      | 21.82       | 22.39       | 70.6      |
| Svelte  | No widget           | 10.68 | 0.00  | 0.00       | 0.00        | 12.97       | —         |
| Svelte  | Official            | 17.75 | 7.07  | 0.00       | 7.07        | 21.77       | 80.72     |
| Svelte  | Component           | 41.56 | 30.88 | 0.00       | 30.88       | 26.61       | 57.41     |
| Svelte  | Svelte on click     | 22.54 | 11.86 | 21.55      | 33.41       | 15.26       | 57.73     |
| Vue     | No widget           | 24.31 | 0.00  | 0.00       | 0.00        | 13.58       | —         |
| Vue     | Official            | 31.38 | 7.07  | 0.00       | 7.07        | 21.95       | 81.23     |
| Vue     | Component           | 46.58 | 22.26 | 0.00       | 22.26       | 25.97       | 61.98     |
| Vue     | Vue on click        | 29.97 | 5.66  | 20.86      | 26.52       | 16.16       | 64.35     |
| Nuxt    | No widget           | 46.13 | 0.00  | 0.00       | 0.00        | 15.34       | —         |
| Nuxt    | Official            | 53.20 | 7.07  | 0.00       | 7.07        | 24.59       | 78.74     |
| Nuxt    | Component           | 70.26 | 24.13 | 0.00       | 24.13       | 26.25       | 61.35     |
| Nuxt    | Nuxt on click       | 50.55 | 4.43  | 19.86      | 24.28       | 16.88       | 63.27     |

## Chat controls

Every integration opened from the keyboard, sent a question and rendered a streamed answer. The table shows the additional actions tested.

| Integration         | Multiline | Indentation | Follow | Copy code | Copy reply | Retry | Escape | Stop |
| ------------------- | --------- | ----------- | ------ | --------- | ---------- | ----- | ------ | ---- |
| HTML + official     | —         | —           | —      | —         | —          | —     | —      | —    |
| DeSource script     | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Script on click     | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| TypeScript          | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| TypeScript on click | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Angular + official  | —         | —           | —      | —         | —          | —     | —      | —    |
| Angular             | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Angular on click    | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| React + official    | —         | —           | —      | —         | —          | —     | —      | —    |
| React               | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| React on click      | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Svelte + official   | —         | —           | —      | —         | —          | —     | —      | —    |
| Svelte              | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Svelte on click     | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Vue + official      | —         | —           | —      | —         | —          | —     | —      | —    |
| Vue                 | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Vue on click        | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Nuxt + official     | —         | —           | —      | —         | —          | —     | —      | —    |
| Nuxt                | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Nuxt on click       | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |

## Mobile Lighthouse

The first four scores measure startup. The last score measures accessibility after the answer appears. Parentheses show how many automated accessibility checks applied in each state. Lighthouse weights checks differently.

| Host    | Integration         | Performance | Accessibility | Best practices | SEO | Open chat accessibility |
| ------- | ------------------- | ----------- | ------------- | -------------- | --- | ----------------------- |
| HTML    | No widget           | 100         | 100 (8)       | 100            | 100 | —                       |
| HTML    | Official            | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| HTML    | DeSource script     | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| HTML    | Script on click     | 100         | 100 (10)      | 100            | 100 | 100 (25)                |
| HTML    | TypeScript          | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| HTML    | TypeScript on click | 100         | 100 (10)      | 100            | 100 | 100 (25)                |
| Angular | No widget           | 100         | 100 (8)       | 100            | 100 | —                       |
| Angular | Official            | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Angular | Component           | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Angular | Angular on click    | 100         | 100 (10)      | 100            | 100 | 100 (25)                |
| React   | No widget           | 100         | 100 (8)       | 100            | 100 | —                       |
| React   | Official            | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| React   | Component           | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| React   | React on click      | 100         | 100 (10)      | 100            | 100 | 100 (25)                |
| Svelte  | No widget           | 100         | 100 (8)       | 100            | 100 | —                       |
| Svelte  | Official            | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Svelte  | Component           | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Svelte  | Svelte on click     | 100         | 100 (10)      | 100            | 100 | 100 (25)                |
| Vue     | No widget           | 100         | 100 (8)       | 100            | 100 | —                       |
| Vue     | Official            | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Vue     | Component           | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Vue     | Vue on click        | 100         | 100 (15)      | 100            | 100 | 100 (25)                |
| Nuxt    | No widget           | 100         | 100 (8)       | 100            | 100 | —                       |
| Nuxt    | Official            | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Nuxt    | Component           | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Nuxt    | Nuxt on click       | 100         | 100 (15)      | 100            | 100 | 100 (25)                |

### Open chat findings

- **Official** (6 of 6 pages) · Insufficient contrast on “How do I fetch the second page?” and “Send”.

### Startup findings

We compare Lighthouse audit IDs with the same host without chat. **New** means the
audit first appeared with this integration. **Already on host** uses the current
row’s estimates, so a change in wasted bytes stays visible even if the audit
already applied. Lighthouse estimates unused JavaScript for the whole bundle.
A new warning can mean the combined app crossed a reporting threshold.

| Host    | Integration         | New                                                              | Already on host                                                                     |
| ------- | ------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| HTML    | No widget           | —                                                                | —                                                                                   |
| HTML    | Official            | Short cache lifetime · 5.8 KiB                                   | —                                                                                   |
| HTML    | DeSource script     | Short cache lifetime · 16.8 KiB                                  | —                                                                                   |
| HTML    | Script on click     | —                                                                | —                                                                                   |
| HTML    | TypeScript          | Short cache lifetime · 17.5 KiB<br>Network dependency chain      | —                                                                                   |
| HTML    | TypeScript on click | —                                                                | —                                                                                   |
| Angular | No widget           | —                                                                | Short cache lifetime · 24.5 KiB<br>Network dependency chain                         |
| Angular | Official            | —                                                                | Short cache lifetime · 30.3 KiB<br>Network dependency chain                         |
| Angular | Component           | Unused JS · 23.3 KiB                                             | Short cache lifetime · 55.7 KiB<br>Network dependency chain                         |
| Angular | Angular on click    | Unused JS · 24.8 KiB                                             | Short cache lifetime · 39.9 KiB<br>Network dependency chain                         |
| React   | No widget           | —                                                                | Unused JS · 42.8 KiB<br>Short cache lifetime · 53.0 KiB<br>Network dependency chain |
| React   | Official            | —                                                                | Unused JS · 42.8 KiB<br>Short cache lifetime · 58.8 KiB<br>Network dependency chain |
| React   | Component           | Blocking CSS · Est savings of 140 ms                             | Unused JS · 42.3 KiB<br>Short cache lifetime · 69.5 KiB<br>Network dependency chain |
| React   | React on click      | —                                                                | Unused JS · 42.2 KiB<br>Short cache lifetime · 53.8 KiB<br>Network dependency chain |
| Svelte  | No widget           | —                                                                | Short cache lifetime · 8.5 KiB<br>Network dependency chain                          |
| Svelte  | Official            | —                                                                | Short cache lifetime · 14.3 KiB<br>Network dependency chain                         |
| Svelte  | Component           | Blocking CSS · Est savings of 150 ms                             | Short cache lifetime · 33.3 KiB<br>Network dependency chain                         |
| Svelte  | Svelte on click     | —                                                                | Short cache lifetime · 18.0 KiB<br>Network dependency chain                         |
| Vue     | No widget           | —                                                                | Short cache lifetime · 19.4 KiB<br>Network dependency chain                         |
| Vue     | Official            | —                                                                | Short cache lifetime · 25.2 KiB<br>Network dependency chain                         |
| Vue     | Component           | Blocking CSS · Est savings of 140 ms                             | Short cache lifetime · 37.3 KiB<br>Network dependency chain                         |
| Vue     | Vue on click        | —                                                                | Short cache lifetime · 23.9 KiB<br>Network dependency chain                         |
| Nuxt    | No widget           | —                                                                | Unused JS · 25.4 KiB<br>Short cache lifetime · 36.5 KiB                             |
| Nuxt    | Official            | —                                                                | Unused JS · 25.4 KiB<br>Short cache lifetime · 42.3 KiB                             |
| Nuxt    | Component           | Network dependency chain<br>Blocking CSS · Est savings of 120 ms | Unused JS · 25.8 KiB<br>Short cache lifetime · 54.3 KiB                             |
| Nuxt    | Nuxt on click       | —                                                                | Unused JS · 26.0 KiB<br>Short cache lifetime · 40.0 KiB                             |

### Timing observations

LCP and TBT are in milliseconds. Long tasks, potential input delay and browser
cache evictions can vary between runs. We show these separately because a
single navigation cannot establish that the widget caused them.

| Host    | Integration         | LCP  | TBT | CLS | Observations                                                 |
| ------- | ------------------- | ---- | --- | --- | ------------------------------------------------------------ |
| HTML    | No widget           | 603  | 0   | 0   | —                                                            |
| HTML    | Official            | 603  | 0   | 0   | —                                                            |
| HTML    | DeSource script     | 611  | 0   | 0   | —                                                            |
| HTML    | Script on click     | 610  | 0   | 0   | —                                                            |
| HTML    | TypeScript          | 611  | 0   | 0   | —                                                            |
| HTML    | TypeScript on click | 609  | 0   | 0   | —                                                            |
| Angular | No widget           | 611  | 0   | 0   | 1 long task found                                            |
| Angular | Official            | 611  | 0   | 0   | —                                                            |
| Angular | Component           | 613  | 0   | 0   | —                                                            |
| Angular | Angular on click    | 614  | 2   | 0   | Max Potential First Input Delay (70 ms)<br>1 long task found |
| React   | No widget           | 610  | 0   | 0   | —                                                            |
| React   | Official            | 1240 | 0   | 0   | —                                                            |
| React   | Component           | 751  | 0   | 0   | —                                                            |
| React   | React on click      | 610  | 0   | 0   | —                                                            |
| Svelte  | No widget           | 611  | 0   | 0   | 1 long task found                                            |
| Svelte  | Official            | 610  | 0   | 0   | —                                                            |
| Svelte  | Component           | 751  | 0   | 0   | 1 long task found                                            |
| Svelte  | Svelte on click     | 602  | 0   | 0   | —                                                            |
| Vue     | No widget           | 610  | 0   | 0   | 1 long task found                                            |
| Vue     | Official            | 610  | 0   | 0   | —                                                            |
| Vue     | Component           | 751  | 0   | 0   | —                                                            |
| Vue     | Vue on click        | 615  | 0   | 0   | —                                                            |
| Nuxt    | No widget           | 612  | 0   | 0   | —                                                            |
| Nuxt    | Official            | 611  | 0   | 0   | —                                                            |
| Nuxt    | Component           | 756  | 0   | 0   | —                                                            |
| Nuxt    | Nuxt on click       | 611  | 0   | 0   | —                                                            |

Lighthouse also reported these findings on every page, including the six pages without chat.

- No CSP found in enforcement mode
- No HSTS header found
- No COOP header found
- No frame control policy found
- No `Content-Security-Policy` header with Trusted Types directive found

<!-- comparison:end -->

## What the checks cover

- **Questions and answers.** Playwright sends a two-line question with
  Shift+Enter and inspects the request body. It checks the visible line
  breaks and spaces in a four-line example, scroll position after a long
  reply and the exact code and Markdown written to a test clipboard.
- **Recovery and keyboard use.** The next request returns HTTP 503. Retry
  must resend the question and show the recovered answer. Escape must close
  chat and return focus to the launcher. Stop must abort an unfinished stream
  while leaving its partial text visible.
- **Scope.** A checkmark means the action passed. A dash means the control was
  missing or the action failed. Every widget must submit to the expected
  library and render the code block. The interaction test and the open-chat
  accessibility test expose the official script’s closed shadow root to the
  scanner. Timings, screenshots and startup audits use the original script
  without that change.

## Integration options

| Capability                                          | Official script                 | DeSource                                                                         |
| --------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------- |
| Set color, position, size, greeting and placeholder | ✓                               | ✓                                                                                |
| Use presets, CSS variables and a custom launcher    | —                               | ✓                                                                                |
| Import an SSR-safe package                          | Browser script                  | ✓ [Package checks](scripts/check-bundle-size.mts)                                |
| Load on first interaction                           | Host can delay script insertion | ✓ [HTML, TypeScript and framework recipes](docs/INTEGRATION.md#deferred-loading) |

These rows describe the available APIs and existing tests. Both scripts can
appear on server-rendered pages. The TypeScript package can be imported on
the server and mounts in the browser. The framework packages handle their
own lifecycle. Vue and Nuxt provide lazy entry points. Angular, React and
Svelte use their framework’s code splitting.

## Method

**Fixtures.** Each of the six hosts renders the same heading and paragraph.
We test it without chat, with [the official async script](upstream/context7-widget.latest.js)
and with both eager and deferred DeSource installs. The HTML page tests our
async script and an esbuild bundle of the public TypeScript mount helper.
Angular uses its production CLI builder. React, Svelte and Vue use Vite.
Nuxt generates a prerendered page and enables the module for both DeSource installs.

**First click.** We build the [documented examples](docs/INTEGRATION.md#deferred-loading)
from the integration guide and package READMEs. The host supplies a button
in place of the built-in launcher. Both HTML examples inline the handler,
including the small entry module that esbuild generates for TypeScript.
The official script always loads at startup in this test. A host could
delay its insertion too.

**Transfer.** Each local server uses gzip level 9. Page size sums the encoded
response bodies requested on initial load, including HTML, scripts, CSS and
Nuxt payloads. Added size subtracts the matching baseline. This captures both
shared dependencies and any extra framework code the widget needs in a minimal
app. Standalone script sizes exclude the HTML tag. For deferred installs we
count the button and loader at startup, then measure the additional bytes
until the chat input receives focus. The runner verifies that the chat API
path and widget CSS first appear in files downloaded on activation. The
download delays the first open.

**Browser work.** Each run starts in a fresh Chromium context at 1280 × 800,
alternating client order between rounds. The tables show median renderer
main-thread CPU time from Chromium’s `TaskDuration` with `threadTicks`.
Startup includes the whole page through 250 ms after load. Reply time covers
Enter through 100 ms after stream completion, including scripting, layout,
scrolling and the mock stream. The same 20-item Markdown list arrives as
200 text deltas in 20 batches spaced 25 ms apart. The runner checks all 20
items in the accessibility tree and fails on page errors or failed requests.
The official client formats each delta. DeSource shows plain text while
streaming and formats the answer when it finishes or the reader stops it.

**Lighthouse.** Each row gets one mobile navigation with simulated throttling
and chat closed. LCP measures the largest contentful paint, TBT measures
total blocking time and CLS measures layout shift. A single run on a local
page cannot predict a production score, interaction latency or time to the
first live answer.

**Accessibility.** At startup, Lighthouse skips the official widget's closed
shadow root. That gives the official script the same set of checks as a
page without chat. For the second audit we open that root before the widget
mounts, then open chat from the keyboard at 412 × 823 px. Both clients
receive the TypeScript reply shown above. The runner takes a Lighthouse
accessibility snapshot and verifies that the checks for button names and
form labels ran. A score of 100 covers only the applicable automated tests.
Keyboard navigation and screen reader use still need manual testing.

### Which findings come from the widget?

The tables include audits scoring below 1, errors, warnings, reported long
tasks and security notices with a severity rating. The same audit can cover
different files after an integration changes the build.

- **Render blocking.** React, Svelte, Vue and Nuxt load a widget stylesheet
  before the first paint. Nuxt's stylesheet also adds a network dependency
  chain. The eager TypeScript fixture adds a chain for its module entry.
  [Loading on the first click](docs/INTEGRATION.md#deferred-loading) clears
  these new findings. Angular, React, Svelte and Vue already load an app
  script on the critical path without chat.
- **Unused JavaScript.** React and Nuxt already have this finding. Angular
  first crosses the reporting threshold with the integration. In the eager
  build Lighthouse flags `main.js`, which also contains Angular. With
  `@defer`, the flagged shared chunk contains only Angular and RxJS. The
  chat renderer and styles download on activation. To check the inputs,
  match the file in the unused JavaScript audit with its entry under
  `outputs` in `angular-deferred-stats.json`.
- **Caching.** The server gives assets a one-hour cache lifetime. The plain
  HTML page has no external assets until a script loads. Both eager scripts
  trigger this warning. Every framework already has it. Adding bytes usually
  increases the estimated savings. Hosts can give content-hashed assets a
  longer lifetime and keep mutable URLs on a shorter schedule.
- **Timing.** Lighthouse reported one long task in the deferred Angular run
  and could not identify its source. It also found long tasks on several
  pages without chat. The timing table includes these observations.

## Reproduce

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm benchmark
```

[The runner](scripts/comparison/run.mts) builds the packages and
[temporary apps](scripts/comparison/fixtures.mts). It saves individual samples,
requested paths, the screenshot and full Lighthouse reports in
`output/comparison/`. Open `html-official.html` for the startup audit or
`html-official-open.html` to inspect the open panel's failing elements.
Every HTML report has a matching JSON file. Run `pnpm comparison:update` to rebuild and refresh this
report, the README and the [interactive comparison](https://context7.desourcelabs.com/#comparison).
Run on an idle machine. Timing varies with hardware, browser version and load.
