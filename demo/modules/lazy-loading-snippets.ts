import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addTemplate, defineNuxtModule, updateTemplates } from 'nuxt/kit';

const defaultHeading = '## Load on first interaction';

const sources = {
  vue: { heading: '## Deferred Loading', filenames: ['DocsHelp.vue'] },
  nuxt: {
    heading: '### Defer loading until an external trigger is activated',
    filenames: ['nuxt.config.ts', 'DocsHelp.vue']
  },
  react: { heading: defaultHeading, filenames: ['DeferredWidget.tsx', 'DocsHelp.tsx'] },
  svelte: { heading: defaultHeading, filenames: ['DeferredWidget.svelte', 'DocsHelp.svelte'] },
  angular: { heading: defaultHeading, filenames: ['deferred-widget.ts', 'docs-help.ts'] }
};

interface CodeFence {
  lines: string[];
  closed: boolean;
}

function readCodeFence(lines: Iterator<string>, opening: string): CodeFence {
  const content: string[] = [];
  for (let next = lines.next(); !next.done; next = lines.next()) {
    const closing = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(next.value)?.[1];
    if (closing && closing[0] === opening[0] && closing.length >= opening.length) {
      return { lines: content, closed: true };
    }
    content.push(next.value);
  }
  return { lines: content, closed: false };
}

function* readMarkdownChunks(markdown: string): Generator<string | CodeFence> {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n').values();
  for (const line of lines) {
    const opening = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    yield opening ? readCodeFence(lines, opening) : line;
  }
}

/** Extract the documented examples at build time without shipping README text or a Markdown parser. */
export function extractLoadingSnippets(markdown: string, heading: string, filenames: readonly string[]) {
  const depth = /^#+/.exec(heading)?.[0].length;
  if (!depth) throw new Error(`Invalid snippet section heading: ${heading}`);

  const blocks: string[][] = [];
  let matches = 0;
  let inSection = false;
  let unclosedFence = false;

  for (const chunk of readMarkdownChunks(markdown)) {
    if (typeof chunk !== 'string') {
      if (inSection) {
        blocks.push(chunk.lines);
        unclosedFence = !chunk.closed;
      }
      continue;
    }

    const level = /^(#{1,6})\s/.exec(chunk)?.[1]?.length;
    if (chunk.trimEnd() === heading) {
      matches++;
      inSection = true;
    } else if (level && level <= depth) {
      inSection = false;
    }
  }

  if (matches !== 1) throw new Error(`Expected one "${heading}" section; found ${matches}.`);
  if (unclosedFence) throw new Error(`Unclosed code fence in "${heading}".`);
  if (blocks.length !== filenames.length) {
    throw new Error(`Expected ${filenames.length} code blocks in "${heading}"; found ${blocks.length}.`);
  }

  return filenames.map((filename, index) => {
    const lines = blocks[index]!;
    if ([`// ${filename}`, `<!-- ${filename} -->`].includes(lines[0]?.trim() ?? '')) lines.shift();
    const code = lines.join('\n');
    if (!code.trim()) throw new Error(`Empty code block for ${filename} in "${heading}".`);
    return { filename, code };
  });
}

export default defineNuxtModule({
  setup(_options, nuxt) {
    const readmes = Object.entries(sources).map(([framework, source]) => ({
      framework,
      ...source,
      path: fileURLToPath(new URL(`../../packages/${framework}/README.md`, import.meta.url))
    }));
    const template = addTemplate({
      filename: 'lazy-loading-snippets.ts',
      write: true,
      async getContents() {
        const entries = await Promise.all(
          readmes.map(async ({ framework, heading, filenames, path }) => {
            const markdown = await readFile(path, 'utf8');
            return [framework, extractLoadingSnippets(markdown, heading, filenames)];
          })
        );
        return `export const lazyLoadingSnippets = ${JSON.stringify(Object.fromEntries(entries), null, 2)};\n`;
      }
    });

    if (nuxt.options.dev) {
      const paths = new Set(readmes.map(({ path }) => path));
      nuxt.options.watch.push(...paths);
      nuxt.hook('builder:watch', (_event, path) => {
        if (paths.has(resolve(nuxt.options.srcDir, path))) {
          return updateTemplates({ filter: ({ dst }) => dst === template.dst });
        }
      });
    }
  }
});
