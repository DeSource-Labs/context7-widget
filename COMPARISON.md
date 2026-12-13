# Context7 widget comparison

**Official** uses the Context7 script. **Enhanced** uses DeSource Context7 Widget.
Both receive the same mock reply so you can compare the controls, CPU time
per answer and Lighthouse scores.

[![The same TypeScript reply in the official Context7 widget and DeSource Context7 Widget with the Glass preset and dark theme](demo/public/comparison.png)](demo/public/comparison.png)

The screenshot uses the same greeting, question, answer and 400 × 540 px
panel. The enhanced widget uses the Glass preset, dark theme, a custom title and
two accent variables. All benchmarks use default styling.

<!-- comparison:start -->

## Chat controls

Both widgets opened from the keyboard and answered the question. We tested
the official script on 6 hosts and all 7 integrations of the enhanced
widget with both eager and first-click loading. The table shows how many
installations passed each check.

| Reader action                       | Official | Enhanced |
| ----------------------------------- | -------- | -------- |
| Send a multiline question           | 0/6      | 14/14    |
| Keep code indentation               | 0/6      | 14/14    |
| Follow a long reply to the end      | 0/6      | 14/14    |
| Copy just the code                  | 0/6      | 14/14    |
| Copy the full Markdown reply        | 0/6      | 14/14    |
| Retry a failed request              | 0/6      | 14/14    |
| Close with Escape and restore focus | 0/6      | 14/14    |
| Stop and keep the partial reply     | 0/6      | 14/14    |

## CPU time per streamed reply

We replayed the same 200-part answer in both widgets. The percentages
compare median CPU time across 5 runs with the official script on the
same host. Measurement starts when the reader sends a question with chat
already open. The replay excludes live API latency.

| Integration | Official | Enhanced (eager)      | Enhanced (deferred)   |
| ----------- | -------- | --------------------- | --------------------- |
| HTML script | 82.99 ms | 52.20 ms (37.1% less) | 50.16 ms (39.6% less) |
| TypeScript  | 82.99 ms | 51.22 ms (38.3% less) | 46.66 ms (43.8% less) |
| Angular     | 83.45 ms | 63.51 ms (23.9% less) | 60.13 ms (27.9% less) |
| React       | 82.54 ms | 67.56 ms (18.1% less) | 70.60 ms (14.5% less) |
| Svelte      | 80.72 ms | 57.41 ms (28.9% less) | 57.73 ms (28.5% less) |
| Vue         | 81.23 ms | 61.98 ms (23.7% less) | 64.35 ms (20.8% less) |
| Nuxt        | 78.74 ms | 61.35 ms (22.1% less) | 63.27 ms (19.6% less) |

## Mobile Lighthouse

The first four scores cover page load. The last measures accessibility with the completed answer visible. Each column shows the range of scores across the pages tested.

| Page     | Count | Performance | Accessibility | Best practices | SEO | Open chat accessibility |
| -------- | ----- | ----------- | ------------- | -------------- | --- | ----------------------- |
| No chat  | 6     | 100         | 100           | 100            | 100 | —                       |
| Official | 6     | 100         | 100           | 100            | 100 | 95                      |
| Enhanced | 14    | 100         | 100           | 100            | 100 | 100                     |

For the open chat test we exposed the official script’s closed shadow root
to Lighthouse. It ran 20 applicable automated checks on the official panel
and 25 on the enhanced panel.

- **Official** (6 of 6 pages) · Insufficient contrast on “How do I fetch the second page?” and “Send”.

Measured 2026-12-13 against the [saved official script](upstream/context7-widget.latest.js) (SHA-256 `45802c3c136d29070d5cfd86d5e06ac17fa9cf194425ed8ef4ad26d8e620c3f0`).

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
- **Scope.** An action counts as a pass only when the control is available
  and works as described. Every widget must submit to the expected
  library and render the code block. The interaction test and the open-chat
  accessibility test expose the official script’s closed shadow root to the
  scanner. Timings, screenshots and startup audits use the official script
  without that change.

## Integration options

| Capability                                          | Official                        | Enhanced                                                                         |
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
and with the enhanced widget loaded eagerly or on first click. The HTML page tests our
async script and an esbuild bundle of the public TypeScript mount helper.
Angular uses its production CLI builder. React, Svelte and Vue use Vite.
Nuxt generates a prerendered page and enables the module for both loading modes.

**First click.** We compile the [loading examples](docs/INTEGRATION.md#deferred-loading)
from the integration guide and package READMEs. The test activates the host's
help button and verifies that the chat code and styles load on demand.
The official script loads at startup in every fixture.

**Browser work.** Each run starts in a fresh browser context. We alternate
client order between rounds and measure main-thread CPU time with
`TaskDuration` and `threadTicks`. The measurement runs from pressing
Enter through 100 ms after stream completion, including scripting, layout,
scrolling and the mock stream. The same 20-item Markdown list arrives as
200 text deltas in 20 batches spaced 25 ms apart. The runner checks all 20
items in the accessibility tree and fails on page errors or failed requests.
The official widget formats each delta. The enhanced widget shows plain text while
streaming and formats the answer when it finishes or the reader stops it.

**Lighthouse.** Each page gets one mobile navigation with simulated throttling
and chat closed. These lab scores apply to the test pages. Production results
depend on the host app, connection and workload.

**Accessibility.** At startup, Lighthouse skips the official widget's closed
shadow root. For the second audit we expose the controls to the scanner
before the widget mounts, then open chat from the keyboard. Both clients
receive the TypeScript reply shown above. The runner takes a Lighthouse
accessibility snapshot and verifies that the checks for button names and
form labels ran. A score of 100 covers only the applicable automated tests.
Keyboard navigation and screen reader use still need manual testing.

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
Every HTML report has a matching JSON file.

Run `pnpm comparison:update` to refresh the highlights here, in the README
and in the [interactive comparison](https://context7.desourcelabs.com/#comparison).
The command also writes a host-by-host breakdown to
`output/comparison/diagnostics.json`. Run on an idle machine for consistent timings.
