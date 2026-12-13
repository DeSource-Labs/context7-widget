# Context7 widget comparison

The official script and the DeSource integrations use Context7 for answers.
These tests replay the same response locally so differences come from the
browser and the integration. No request reaches Context7.

[![The same TypeScript example in the official script and the dark Glass preset](demo/public/comparison.png)](demo/public/comparison.png)

The screenshot uses the same greeting, question, answer and 400 × 540 px
panel. The right side uses the Glass preset, dark theme, a custom title and
two accent variables. All benchmarks use default styling.

<!-- comparison:start -->

Measured 2026-12-12 with Chromium 160.0.8195.19, Lighthouse 13.8.0 and Node v26.7.0 on Apple M1.
The [upstream snapshot](upstream/context7-widget.latest.js) has SHA-256 `45802c3c136d29070d5cfd86d5e06ac17fa9cf194425ed8ef4ad26d8e620c3f0`.

## What loads and what runs

Gzip sizes are in KiB. **Added** is the difference from the same host without chat.
CPU times are medians of 5 runs, in milliseconds. The first-click row excludes
the 20.81 KiB script from startup and includes it when testing chat.

| Host    | Integration     | Page  | Added | Startup CPU | Reply CPU |
| ------- | --------------- | ----- | ----- | ----------- | --------- |
| HTML    | No widget       | 0.24  | 0.00  | 10.89       | —         |
| HTML    | Official        | 7.32  | 7.08  | 20.99       | 43.11     |
| HTML    | DeSource script | 21.08 | 20.84 | 25.8        | 30.28     |
| HTML    | First click     | 0.55  | 0.31  | 12.35       | 28.69     |
| HTML    | TypeScript      | 21.86 | 21.62 | 21.51       | 29.23     |
| Angular | No widget       | 30.68 | 0.00  | 16.51       | —         |
| Angular | Official        | 37.75 | 7.07  | 26.22       | 42.48     |
| Angular | Component       | 69.67 | 38.99 | 30.44       | 35.41     |
| React   | No widget       | 66.35 | 0.00  | 20.57       | —         |
| React   | Official        | 73.42 | 7.07  | 29.11       | 40.78     |
| React   | Component       | 86.77 | 20.42 | 35.37       | 38.25     |
| Svelte  | No widget       | 10.68 | 0.00  | 13.77       | —         |
| Svelte  | Official        | 17.75 | 7.07  | 23.48       | 39.28     |
| Svelte  | Component       | 41.55 | 30.87 | 26.02       | 30.82     |
| Vue     | No widget       | 24.31 | 0.00  | 12.69       | —         |
| Vue     | Official        | 31.38 | 7.07  | 20.52       | 73.06     |
| Vue     | Component       | 46.58 | 22.26 | 24.56       | 59.9      |
| Nuxt    | No widget       | 46.13 | 0.00  | 15.99       | —         |
| Nuxt    | Official        | 53.20 | 7.07  | 24.25       | 39.91     |
| Nuxt    | Component       | 70.26 | 24.13 | 26.46       | 37.31     |

## Chat controls

Every integration opened from the keyboard, sent a question and rendered a streamed answer. The table shows the additional actions tested.

| Integration        | Multiline | Indentation | Follow | Copy code | Copy reply | Retry | Escape | Stop |
| ------------------ | --------- | ----------- | ------ | --------- | ---------- | ----- | ------ | ---- |
| HTML + official    | —         | —           | —      | —         | —          | —     | —      | —    |
| DeSource script    | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| First click        | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| TypeScript         | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Angular + official | —         | —           | —      | —         | —          | —     | —      | —    |
| Angular            | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| React + official   | —         | —           | —      | —         | —          | —     | —      | —    |
| React              | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Svelte + official  | —         | —           | —      | —         | —          | —     | —      | —    |
| Svelte             | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Vue + official     | —         | —           | —      | —         | —          | —     | —      | —    |
| Vue                | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |
| Nuxt + official    | —         | —           | —      | —         | —          | —     | —      | —    |
| Nuxt               | ✓         | ✓           | ✓      | ✓         | ✓          | ✓     | ✓      | ✓    |

## Mobile Lighthouse

The first four scores measure startup. The last score measures accessibility after the answer appears. Parentheses show how many automated accessibility checks applied in each state. Lighthouse weights checks differently.

| Host    | Integration     | Performance | Accessibility | Best practices | SEO | Open chat accessibility |
| ------- | --------------- | ----------- | ------------- | -------------- | --- | ----------------------- |
| HTML    | No widget       | 100         | 100 (8)       | 100            | 100 | —                       |
| HTML    | Official        | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| HTML    | DeSource script | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| HTML    | First click     | 100         | 100 (10)      | 100            | 100 | 100 (25)                |
| HTML    | TypeScript      | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Angular | No widget       | 100         | 100 (8)       | 100            | 100 | —                       |
| Angular | Official        | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Angular | Component       | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| React   | No widget       | 100         | 100 (8)       | 100            | 100 | —                       |
| React   | Official        | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| React   | Component       | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Svelte  | No widget       | 100         | 100 (8)       | 100            | 100 | —                       |
| Svelte  | Official        | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Svelte  | Component       | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Vue     | No widget       | 100         | 100 (8)       | 100            | 100 | —                       |
| Vue     | Official        | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Vue     | Component       | 100         | 100 (16)      | 100            | 100 | 100 (25)                |
| Nuxt    | No widget       | 100         | 100 (8)       | 100            | 100 | —                       |
| Nuxt    | Official        | 100         | 100 (8)       | 100            | 100 | 95 (20)                 |
| Nuxt    | Component       | 100         | 100 (16)      | 100            | 100 | 100 (25)                |

### Open chat findings

- **Official** · Insufficient contrast on “How do I fetch the second page?” and “Send”. (6 of 14 widget pages)

### Startup findings

LCP and TBT are in milliseconds. Each row lists findings beyond those shared by every page.

| Host    | Integration     | LCP  | TBT | CLS | Findings                                                                                                                                                                                                                                                              |
| ------- | --------------- | ---- | --- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTML    | No widget       | 620  | 0   | 0   | 1 long task found<br>Chrome evicted the page from the back/forward cache under memory pressure                                                                                                                                                                        |
| HTML    | Official        | 611  | 0   | 0   | Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 6 KiB)                                                                                                                                     |
| HTML    | DeSource script | 610  | 0   | 0   | Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 17 KiB)                                                                                                                                    |
| HTML    | First click     | 610  | 0   | 0   | Chrome evicted the page from the back/forward cache under memory pressure                                                                                                                                                                                             |
| HTML    | TypeScript      | 616  | 0   | 0   | Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 17 KiB)<br>Network dependency tree                                                                                                         |
| Angular | No widget       | 603  | 0   | 0   | Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 25 KiB)<br>Network dependency tree                                                                                                         |
| Angular | Official        | 604  | 0   | 0   | Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 30 KiB)<br>Network dependency tree                                                                                                         |
| Angular | Component       | 617  | 5   | 0   | 1 long task found<br>Reduce unused JavaScript (Est savings of 23 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 56 KiB)<br>Network dependency tree                                |
| React   | No widget       | 611  | 0   | 0   | Reduce unused JavaScript (Est savings of 43 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 53 KiB)<br>Network dependency tree                                                     |
| React   | Official        | 1212 | 0   | 0   | Reduce unused JavaScript (Est savings of 43 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 59 KiB)<br>Network dependency tree                                                     |
| React   | Component       | 751  | 0   | 0   | Reduce unused JavaScript (Est savings of 42 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 70 KiB)<br>Network dependency tree<br>Render-blocking requests (Est savings of 140 ms) |
| Svelte  | No widget       | 614  | 0   | 0   | Use efficient cache lifetimes (Est savings of 8 KiB)<br>Network dependency tree                                                                                                                                                                                       |
| Svelte  | Official        | 915  | 0   | 0   | 1 long task found<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 14 KiB)<br>Network dependency tree                                                                                    |
| Svelte  | Component       | 751  | 1   | 0   | 1 long task found<br>Use efficient cache lifetimes (Est savings of 33 KiB)<br>Network dependency tree<br>Render-blocking requests (Est savings of 150 ms)                                                                                                             |
| Vue     | No widget       | 610  | 0   | 0   | Use efficient cache lifetimes (Est savings of 19 KiB)<br>Network dependency tree                                                                                                                                                                                      |
| Vue     | Official        | 910  | 0   | 0   | Use efficient cache lifetimes (Est savings of 25 KiB)<br>Network dependency tree                                                                                                                                                                                      |
| Vue     | Component       | 751  | 0   | 0   | 1 long task found<br>Use efficient cache lifetimes (Est savings of 37 KiB)<br>Network dependency tree<br>Render-blocking requests (Est savings of 140 ms)                                                                                                             |
| Nuxt    | No widget       | 614  | 0   | 0   | Reduce unused JavaScript (Est savings of 25 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 37 KiB)                                                                                |
| Nuxt    | Official        | 640  | 0   | 0   | Reduce unused JavaScript (Est savings of 25 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 42 KiB)                                                                                |
| Nuxt    | Component       | 761  | 0   | 0   | Reduce unused JavaScript (Est savings of 26 KiB)<br>Chrome evicted the page from the back/forward cache under memory pressure<br>Use efficient cache lifetimes (Est savings of 54 KiB)<br>Network dependency tree<br>Render-blocking requests (Est savings of 140 ms) |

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

**Fixtures.** Each host renders the same heading and text without a widget,
with [the saved Context7 script](upstream/context7-widget.latest.js), and with
the corresponding package and styles. The official script loads asynchronously
on the unchanged baseline. The HTML group also includes our async script,
[the first-click recipe](docs/INTEGRATION.md#load-the-script-on-the-first-click)
and an esbuild bundle using the public TypeScript mount helper. Angular uses
the production CLI builder. React, Svelte and Vue use Vite. Nuxt generates a
prerendered page with its module enabled for the widget case.

**Transfer.** Each local server uses gzip level 9. Page size sums the encoded
response bodies requested on initial load, including HTML, scripts, CSS and
Nuxt payloads. Added size subtracts the matching baseline. This captures both
shared dependencies and any extra framework code the widget needs in a minimal
app. Standalone script sizes exclude the HTML tag. The first-click recipe
includes its inline handler and button at startup. The test verifies that the
script downloads once on first use. That download delays the first open.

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

**Reading the diagnostics.** The tables include audits scoring below 1,
errors, warnings, reported long tasks and security notices with a severity
rating. The local server gives assets a one-hour cache
lifetime. Lighthouse flags that even on some pages without chat. React and
Nuxt also ship unused JavaScript on the baseline page. In the eager React,
Svelte, Vue and Nuxt fixtures, the widget stylesheet blocks rendering.
If most visitors leave chat closed, [defer the component and its CSS](docs/INTEGRATION.md#deferred-loading)
until they open it.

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
