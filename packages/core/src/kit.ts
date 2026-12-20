import type { Context7RenderedErrorHtml } from './runtime.js';
import type { Context7Role } from './types.js';

export type Context7ErrorDisplayItem = {
  html: Context7RenderedErrorHtml;
  id: string;
  kind: 'error';
  question: string;
};

export type Context7MessageDisplayItem = {
  content: string;
  id: string;
  kind: 'message';
  role: Context7Role;
  streaming?: boolean;
};

export type Context7ToolDisplayItem = {
  contentId: string;
  expanded: boolean;
  hasResult: boolean;
  id: string;
  kind: 'tool';
  query: string;
  result: string;
  toolCallId: string;
};

export type Context7DisplayItem = Context7ErrorDisplayItem | Context7MessageDisplayItem | Context7ToolDisplayItem;

export { toggleContext7Expansion, restoreContext7Panel } from './modal.js';
export { createContext7StackedRegistry } from './registry.js';
export type { Context7StackedRegistry } from './registry.js';

export { createContext7CompletedMarkdownRenderer } from './completed-markdown.js';

export {
  compactContext7WidgetOptions,
  context7WidgetEvents,
  context7WidgetOptionKeys,
  isContext7WidgetEventName,
  mergeContext7WidgetOptions
} from './options.js';

// The framework-author surface is a strict superset of /core. Keeping the shared
// exports here prevents the two public entry points from drifting as core evolves.
export * from './core.js';
export { callContext7ListenerSafely } from './listener.js';
export { createContext7WidgetControls } from './controller.js';
export { CONTEXT7_URL, DESOURCE_LABS_URL, context7LogoPath, deSourceLabsLogoUrl } from './config.js';
export {
  assertBrowser,
  cancelRenderFrame,
  captureTriggerAccessibility,
  isContext7WidgetTriggerElement,
  querySelectorSafely,
  requestRenderFrame,
  resizeContext7Input,
  resolveContext7CustomTrigger,
  resolveTarget,
  restoreTriggerAccessibility,
  trapFocus,
  updateAnchorPosition
} from './dom.js';
export type { Context7CustomTriggerResolution } from './dom.js';
export type {
  Context7LauncherVariant,
  Context7Position,
  Context7Theme,
  Context7TriggerA11yState,
  Context7WidgetAnswerCompleteEventDetail,
  Context7WidgetAnswerEventDetail,
  Context7WidgetBaseEventDetail,
  Context7WidgetCancelEventDetail,
  Context7WidgetCallbacks,
  Context7WidgetController,
  Context7WidgetDomEvent,
  Context7WidgetDomEventMap,
  Context7WidgetErrorEventDetail,
  Context7WidgetEventDetail,
  Context7WidgetEventDetailFor,
  Context7WidgetEventMap,
  Context7WidgetEventName,
  Context7WidgetEventPayload,
  Context7WidgetLifecycleEventDetail,
  Context7WidgetInstance,
  Context7WidgetPreset,
  Context7WidgetQuestionEventDetail,
  Context7WidgetTarget,
  Context7WidgetTrigger,
  Context7WidgetToolCallEventDetail,
  Context7WidgetToolResultEventDetail
} from './types.js';
