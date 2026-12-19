import deSourceLabsLogoSource from './assets/desourcelabs.png?inline';
import { DEFAULT_CONTEXT7_INITIAL_MESSAGE } from './runtime.js';
import { context7WidgetLabels, resolveContext7WidgetLabels } from './labels.js';
import { normalizeContext7WidgetTrigger } from './dom.js';
import type {
  Context7LauncherVariant,
  Context7Position,
  Context7Theme,
  Context7WidgetConfig,
  Context7WidgetOptions,
  Context7WidgetPreset
} from './types.js';

export type Context7WidgetConfigInput = {
  readonly [Key in keyof Context7WidgetOptions]?: unknown;
};

export const CONTEXT7_URL = 'https://context7.com';
export const DESOURCE_LABS_URL = 'https://desourcelabs.com';

export const deSourceLabsLogoUrl = deSourceLabsLogoSource;

export const context7LogoPath =
  'M10.6 15.3c0 2.2-.9 4.1-2.4 5.8h3.4v1.7H6.3v-1.6c1.7-1.8 2.3-3.3 2.3-5.9h2Zm6.8 0c0 2.2.9 4.1 2.4 5.8h-3.4v1.7h5.3v-1.6c-1.7-1.8-2.3-3.3-2.3-5.9h-2ZM10.6 12.7c0-2.2-.9-4.1-2.4-5.8h3.4V5.2H6.3v1.6c1.7 1.8 2.3 3.3 2.3 5.9h2Zm6.8 0c0-2.2.9-4.1 2.4-5.8h-3.4V5.2h5.3v1.6c-1.7 1.8-2.3 3.3-2.3 5.9h-2Z';

export const context7WidgetDefaults = /* @__PURE__ */ Object.freeze({
  backdrop: false,
  closeOnOutsideClick: true,
  color: '',
  customTrigger: '',
  defaultOpen: false,
  expandable: false,
  headerIcon: false,
  initialMessage: DEFAULT_CONTEXT7_INITIAL_MESSAGE,
  labels: context7WidgetLabels,
  launcherLabel: 'Ask AI',
  launcherVariant: 'icon',
  library: '',
  linkBaseUrl: '',
  messageStyle: 'conversation',
  panelHeight: '',
  panelWidth: '',
  placeholder: 'Ask a question…',
  position: 'bottom-right',
  preset: 'default',
  suggestions: Object.freeze([]),
  theme: 'auto',
  title: 'Ask the docs',
  widgetId: 'default'
} as const satisfies Context7WidgetConfig);

/** Apply runtime-safe defaults and normalize options received from JavaScript. */
export function resolveContext7WidgetConfig(options: Context7WidgetConfigInput): Context7WidgetConfig {
  const defaults = context7WidgetDefaults;
  const position = choice<Context7Position>(options.position, defaults.position, [
    'bottom-left',
    'top-right',
    'top-left',
    'center',
    'inline',
    'anchor'
  ]);

  return {
    backdrop: position !== 'inline' && normalizeBoolean(options.backdrop, position === 'center'),
    closeOnOutsideClick: normalizeBoolean(options.closeOnOutsideClick, defaults.closeOnOutsideClick),
    color: normalizeOptionalString(options.color),
    customTrigger: normalizeContext7WidgetTrigger(options.customTrigger),
    defaultOpen: normalizeBoolean(options.defaultOpen, position === 'inline'),
    expandable: options.expandable === true,
    headerIcon: normalizeOptionalString(options.headerIcon) || false,
    initialMessage: normalizeContent(options.initialMessage, defaults.initialMessage),
    labels: resolveContext7WidgetLabels(options.labels),
    launcherLabel: normalizeString(options.launcherLabel, defaults.launcherLabel),
    launcherVariant: choice<Context7LauncherVariant>(options.launcherVariant, defaults.launcherVariant, [
      'pill',
      'badge'
    ]),
    library: normalizeOptionalString(options.library),
    linkBaseUrl: normalizeOptionalString(options.linkBaseUrl),
    messageStyle: options.messageStyle === 'bubbles' ? 'bubbles' : defaults.messageStyle,
    panelHeight: normalizeOptionalString(options.panelHeight),
    panelWidth: normalizeOptionalString(options.panelWidth),
    placeholder: normalizeString(options.placeholder, defaults.placeholder),
    position,
    preset: choice<Context7WidgetPreset>(options.preset, defaults.preset, [
      'minimal',
      'glass',
      'neo',
      'terminal',
      'brutalist'
    ]),
    suggestions: normalizeSuggestions(options.suggestions),
    theme: choice<Context7Theme>(options.theme, defaults.theme, ['light', 'dark']),
    title: normalizeString(options.title, defaults.title),
    widgetId: normalizeString(options.widgetId, defaults.widgetId)
  };
}

export { normalizeContext7WidgetTrigger } from './dom.js';

function normalizeSuggestions(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return context7WidgetDefaults.suggestions;
  return [...new Set(value.map(normalizeOptionalString).filter(Boolean))];
}

function normalizeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeOptionalString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeString(value: unknown, fallback: string): string {
  return normalizeOptionalString(value) || fallback;
}

function normalizeContent(value: unknown, fallback: string): string {
  return typeof value === 'string' && (value === '' || value.trim()) ? value : fallback;
}

function choice<Value extends string>(value: unknown, fallback: Value, alternatives: readonly Value[]): Value {
  return alternatives.includes(value as Value) ? (value as Value) : fallback;
}
