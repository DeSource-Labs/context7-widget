import { renderMarkdown, type Context7MarkdownOptions, type Context7RenderedMarkdown } from './markdown.js';
import type { Context7MessageDisplayItem } from './kit.js';

type Context7MarkdownRenderer<Output> = (markdown: string, options?: Context7MarkdownOptions) => Output;
type Context7CompletedMarkdownCacheEntry<Output> = readonly [
  content: string,
  baseUrl: string,
  copyCodeLabel: string,
  output: Output
];
type Context7CompletedMarkdownRenderer<Output> = (
  item: Context7MessageDisplayItem,
  options: Context7MarkdownOptions
) => Output;

/** Cache completed answer HTML without coupling lightweight kit helpers to the Markdown renderer. */
export function createContext7CompletedMarkdownRenderer(): Context7CompletedMarkdownRenderer<Context7RenderedMarkdown>;
export function createContext7CompletedMarkdownRenderer<Output>(
  renderer: Context7MarkdownRenderer<Output>
): Context7CompletedMarkdownRenderer<Output>;
export function createContext7CompletedMarkdownRenderer(
  renderer: Context7MarkdownRenderer<unknown> = renderMarkdown
): Context7CompletedMarkdownRenderer<unknown> {
  const cache = new WeakMap<Context7MessageDisplayItem, Context7CompletedMarkdownCacheEntry<unknown>>();
  return (item, options) => {
    const baseUrl = options.baseUrl ?? '';
    const copyCodeLabel = options.copyCodeLabel ?? '';
    const cached = cache.get(item);
    if (cached?.[0] === item.content && cached[1] === baseUrl && cached[2] === copyCodeLabel) return cached[3];
    const output = renderer(item.content, options);
    cache.set(item, [item.content, baseUrl, copyCodeLabel, output]);
    return output;
  };
}
