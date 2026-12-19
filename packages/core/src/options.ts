import type { Context7WidgetEventName, Context7WidgetOptions } from './types.js';

export const context7WidgetEvents = [
  'c7:ready',
  'c7:open',
  'c7:close',
  'c7:cancel',
  'c7:question',
  'c7:first-token',
  'c7:answer',
  'c7:answer-complete',
  'c7:tool-call',
  'c7:tool-result',
  'c7:error'
] as const satisfies readonly Context7WidgetEventName[];

export const context7WidgetOptionKeys = [
  'backdrop',
  'closeOnOutsideClick',
  'color',
  'customTrigger',
  'defaultOpen',
  'expandable',
  'headerIcon',
  'initialMessage',
  'labels',
  'launcherLabel',
  'launcherVariant',
  'library',
  'linkBaseUrl',
  'messageStyle',
  'panelHeight',
  'panelWidth',
  'placeholder',
  'position',
  'preset',
  'suggestions',
  'theme',
  'title',
  'widgetId'
] as const satisfies readonly (keyof Context7WidgetOptions)[];

export function compactContext7WidgetOptions(options: Partial<Context7WidgetOptions>): Partial<Context7WidgetOptions> {
  const compacted: Partial<Context7WidgetOptions> = {};

  for (const key of context7WidgetOptionKeys) {
    copyContext7WidgetOption(compacted, options, key);
  }

  return compacted;
}

/** Merge layered widget defaults while preserving partial localization dictionaries. */
export function mergeContext7WidgetOptions(
  ...layers: readonly Readonly<Partial<Context7WidgetOptions>>[]
): Partial<Context7WidgetOptions> {
  const merged: Partial<Context7WidgetOptions> = {};
  let labels: Context7WidgetOptions['labels'];

  for (const layer of layers) {
    const compacted = compactContext7WidgetOptions(layer);
    Object.assign(merged, compacted);
    if (compacted.labels) labels = { ...labels, ...compacted.labels };
  }

  if (labels) merged.labels = labels;
  return merged;
}

function copyContext7WidgetOption<Key extends keyof Context7WidgetOptions>(
  target: Partial<Context7WidgetOptions>,
  source: Partial<Context7WidgetOptions>,
  key: Key
): void {
  const value = source[key];
  if (value !== undefined && (value !== '' || key === 'initialMessage')) target[key] = value;
}

export function isContext7WidgetEventName(value: string): value is Context7WidgetEventName {
  return (context7WidgetEvents as readonly string[]).includes(value);
}
