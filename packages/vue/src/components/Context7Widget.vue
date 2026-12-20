<template>
  <div
    ref="root"
    v-bind="$attrs"
    class="context7-widget"
    :backdrop-active="resolvedConfig.backdrop ? '' : undefined"
    :close-on-outside-click="String(resolvedCloseOnOutsideClick)"
    :color="resolvedConfig.color || undefined"
    :custom-trigger="customTriggerSelector"
    :custom-trigger-active="hasCustomTrigger ? '' : undefined"
    :default-open="String(resolvedConfig.defaultOpen)"
    :launcher-variant="resolvedConfig.launcherVariant"
    :library="resolvedLibrary"
    :message-style="resolvedConfig.messageStyle"
    :open="isOpen ? '' : undefined"
    :panel-height="resolvedConfig.panelHeight || undefined"
    :panel-width="resolvedConfig.panelWidth || undefined"
    :position="resolvedPosition"
    :preset="resolvedConfig.preset"
    :style="widgetStyle"
    :theme="resolvedConfig.theme"
    :widget-id="resolvedConfig.widgetId"
    @keydown="onKeyDown"
    @keyup="stopPanelKeyPropagation"
    @keypress="stopPanelKeyPropagation"
  >
    <div class="c7-backdrop" data-c7-backdrop part="backdrop" aria-hidden="true" @click="onBackdropClick" />

    <button
      v-if="rendersManagedTrigger"
      :id="managedTriggerId"
      ref="managedTrigger"
      class="context7-widget-trigger"
      type="button"
      :aria-controls="panelId"
      :aria-expanded="isOpen"
      :aria-label="resolvedConfig.launcherLabel"
      aria-haspopup="dialog"
      :data-preset="resolvedConfig.preset"
      :data-theme="resolvedConfig.theme"
      @click="openFrom($event.currentTarget)"
    >
      <slot name="trigger" :label="resolvedConfig.launcherLabel" :trigger-id="managedTriggerId">
        {{ resolvedConfig.launcherLabel }}
      </slot>
    </button>

    <dialog
      :id="panelId"
      ref="panel"
      :open="isOpen"
      :aria-label="resolvedConfig.title"
      :aria-busy="busy"
      :aria-modal="resolvedPosition === 'center'"
      class="c7-panel"
      part="panel"
    >
      <header class="c7-header" part="header">
        <img
          v-if="resolvedConfig.headerIcon"
          class="c7-header-icon"
          part="header-icon"
          :src="resolvedConfig.headerIcon"
          alt=""
        />
        <div class="c7-title" part="title">{{ resolvedConfig.title }}</div>
        <button
          v-if="resolvedConfig.expandable"
          class="c7-expand"
          part="expand-button"
          type="button"
          :aria-label="resolvedLabels.expand"
          @click="toggleContext7Expansion(panel!, resolvedLabels, resolvedCloseOnOutsideClick)"
        />
        <button
          class="c7-close"
          part="close-button"
          type="button"
          :aria-label="resolvedLabels.close"
          @click="close"
        ></button>
      </header>

      <div
        ref="messagesElement"
        :aria-label="resolvedLabels.conversation"
        aria-live="polite"
        aria-relevant="additions text"
        class="c7-messages"
        part="messages"
        role="log"
        @click="onDelegatedCopyClick"
        @scroll="onMessagesScroll"
      >
        <div v-if="greeting" class="c7-message c7-message--assistant" part="message assistant-message">
          <div v-html="greeting" />
        </div>
        <div v-if="!displayItems.length && resolvedConfig.suggestions.length" class="c7-suggestions">
          <button
            v-for="question in resolvedConfig.suggestions"
            :key="question"
            class="c7-suggestion"
            type="button"
            @click="suggest(question)"
          >
            {{ question }}
          </button>
        </div>
        <template v-for="item in displayItems" :key="item.id">
          <div
            v-if="item.kind === 'message'"
            :class="['c7-message', `c7-message--${item.role}`]"
            :part="`message ${item.role}-message`"
          >
            <div
              v-if="item.role === 'assistant' && !item.streaming"
              v-html="renderCompletedMarkdown(item, markdownOptions)"
            />
            <div v-else>{{ item.content }}</div>
            <button
              v-if="item.role === 'assistant' && !item.streaming"
              :aria-disabled="item.copied ? 'true' : undefined"
              :aria-label="item.copied ? resolvedLabels.copied : resolvedLabels.copyAnswer"
              class="c7-copy-answer"
              part="answer-copy"
              data-c7-copy-answer
              :data-c7-copied="item.copied ? '' : undefined"
              :title="item.copied ? resolvedLabels.copied : resolvedLabels.copyAnswer"
              type="button"
              @click.stop="copyActions.copy(item, item.content)"
            >
              <span class="c7-copy-icon" aria-hidden="true"></span>
              <span aria-live="polite" class="c7-copy-status">
                {{ item.copied ? resolvedLabels.copied : '' }}
              </span>
            </button>
          </div>

          <div
            v-else-if="item.kind === 'error'"
            class="c7-message c7-message--error"
            part="message error-message"
            role="alert"
          >
            <div v-html="item.html" />
            <button class="c7-retry" type="button" @click="retryError(item.id)">
              {{ resolvedLabels.retry }}
            </button>
          </div>

          <div v-else class="c7-tool-call" part="tool-call">
            <div class="c7-tool-header">
              <span>{{ resolvedLabels.searching }}: {{ item.query }}</span>
              <span v-if="!item.hasResult" class="c7-spinner" aria-hidden="true"></span>
            </div>

            <div v-if="item.hasResult" class="c7-tool-result">
              <button
                class="c7-tool-toggle"
                part="tool-toggle"
                type="button"
                :aria-controls="item.contentId"
                :aria-expanded="item.expanded"
                @click="item.expanded = !item.expanded"
              >
                <span>{{ item.expanded ? resolvedLabels.hideResults : resolvedLabels.viewResults }}</span>
              </button>
              <section
                :id="item.contentId"
                :aria-label="resolvedLabels.searchResults"
                :hidden="!item.expanded"
                class="c7-tool-content"
              >
                <pre>{{ item.result }}</pre>
              </section>
            </div>
          </div>
        </template>

        <output v-if="showTyping" :aria-label="resolvedLabels.responding" class="c7-typing" part="typing">
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </output>
      </div>

      <form class="c7-composer" part="composer" @submit.prevent="busy ? cancel() : send()">
        <textarea
          ref="input"
          v-model="draft"
          :aria-label="resolvedLabels.input"
          class="c7-input"
          part="input"
          autocomplete="off"
          :readonly="busy"
          rows="1"
          :placeholder="resolvedConfig.placeholder"
          @input="resizeInput"
        />
        <button
          ref="sendButton"
          :aria-label="busy ? resolvedLabels.stopResponse : resolvedLabels.sendQuestion"
          class="c7-send"
          part="send-button"
          type="submit"
        />
      </form>

      <footer class="c7-footer" part="footer">
        <span class="c7-branding" part="powered-by" :aria-label="resolvedLabels.branding">
          <a
            class="c7-brand-link"
            :href="CONTEXT7_URL"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="resolvedLabels.context7Attribution"
            :title="resolvedLabels.context7Attribution"
          >
            <span class="c7-brand-prefix">{{ resolvedLabels.poweredBy }}</span>
            <svg class="c7-brand-logo c7-brand-logo--context7" aria-hidden="true" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="4" fill="currentColor"></rect>
              <path :d="context7LogoPath" fill="var(--c7-footer-background, #000)"></path>
            </svg>
          </a>
          <span class="c7-brand-separator" aria-hidden="true">·</span>
          <a
            class="c7-brand-link"
            :href="DESOURCE_LABS_URL"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="resolvedLabels.deSourceLabsAttribution"
            :title="resolvedLabels.deSourceLabsAttribution"
          >
            <span class="c7-brand-prefix">{{ resolvedLabels.enhancedBy }}</span>
            <img class="c7-brand-logo c7-brand-logo--desource" :src="deSourceLabsLogoUrl" alt="" />
          </a>
        </span>
      </footer>
    </dialog>

    <button
      v-if="!hasCustomTrigger"
      ref="launcher"
      class="c7-launcher"
      part="launcher"
      type="button"
      :aria-controls="panelId"
      :aria-expanded="isOpen"
      :aria-label="resolvedConfig.launcherLabel"
      aria-haspopup="dialog"
      @click="openFrom($event.currentTarget)"
    >
      <span class="c7-launcher-label">{{ resolvedConfig.launcherLabel }}</span>
    </button>

    <slot />
  </div>
</template>

<script setup lang="ts">
import {
  CONTEXT7_URL,
  DESOURCE_LABS_URL,
  acquireContext7Modal,
  buildContext7ErrorHtml,
  callContext7ListenerSafely,
  cancelRenderFrame,
  captureTriggerAccessibility,
  createContext7CopyActionController,
  createContext7CompletedMarkdownRenderer,
  createContext7ConversationEngine,
  createContext7ConversationRenderBridge,
  context7LogoPath,
  deSourceLabsLogoUrl,
  formatContext7ToolResult,
  getContext7ToolQuery,
  isContext7WidgetTriggerElement,
  mergeContext7WidgetOptions,
  normalizeContext7WidgetTrigger,
  renderMarkdown,
  requestRenderFrame,
  resizeContext7Input,
  resolveContext7MarkdownBaseUrl,
  resolveContext7CustomTrigger,
  resolveContext7WidgetConfig,
  restoreContext7Panel,
  restoreTriggerAccessibility,
  syncContext7CopyButton,
  toggleContext7Expansion,
  trapFocus,
  updateAnchorPosition as _updateAnchorPosition,
  type Context7ConversationEvent,
  type Context7ConversationState,
  type Context7Message,
  type Context7ToolCall,
  type Context7ToolResult,
  type Context7TriggerA11yState,
  type Context7WidgetLifecycleEventDetail,
  type Context7WidgetSendResult
} from '@desource/context7-widget/kit';
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  toValue,
  useId,
  useTemplateRef,
  watch,
  type MaybeRefOrGetter
} from 'vue';
import { context7WidgetDefaultsKey } from '../internal/injection';
import { registerVueContext7Widget, unregisterVueContext7Widget } from '../internal/registry';
import type {
  Context7WidgetEmits,
  Context7WidgetExpose,
  Context7WidgetProps,
  Context7WidgetSlots,
  Context7WidgetStateListener,
  DisplayItem,
  MessageDisplayItem,
  ToolDisplayItem
} from '../types';

defineOptions({
  inheritAttrs: false
});

const props = withDefaults(defineProps<Context7WidgetProps>(), {
  backdrop: undefined,
  closeOnOutsideClick: undefined,
  defaultOpen: undefined,
  expandable: undefined,
  headerIcon: undefined,
  open: undefined
});
defineSlots<Context7WidgetSlots>();
const emit = defineEmits<Context7WidgetEmits>();

const defaults = inject(context7WidgetDefaultsKey, {});
const root = useTemplateRef('root');
const panel = useTemplateRef('panel');
const input = useTemplateRef('input');
const sendButton = useTemplateRef('sendButton');
const launcher = useTemplateRef('launcher');
const managedTrigger = useTemplateRef('managedTrigger');
const messagesElement = useTemplateRef('messagesElement');
const isOpen = ref(false);
const busy = ref(false);
const draft = ref('');
type VueMessage = MessageDisplayItem & { copied?: boolean };
type VueDisplayItem = Exclude<DisplayItem, MessageDisplayItem> | VueMessage;
const displayItems = ref<VueDisplayItem[]>([]);

const showTyping = ref(false);
let activeAnchor: Element | null = null;
const hasBoundExternalTrigger = ref(false);
let messageCounter = 0;
const instanceId = useId().replace(/[^\w-]/g, '-');
const managedTriggerId = `context7-widget-trigger-${instanceId}`;
const panelId = `context7-widget-panel-${instanceId}`;
const stateListeners = new Set<Context7WidgetStateListener>();
let customTriggerObserver: MutationObserver | null = null;
let customTriggerWarningKey = '';
let externalTrigger: Element | null = null;
let externalTriggerAccessibility: Context7TriggerA11yState | null = null;
let floatingLayoutFrame: number | null = null;
let floatingResizeObserver: ResizeObserver | null = null;
let floatingViewport: VisualViewport | null = null;
let lastFocus: Element | null = null;
let releaseModal: (() => void) | null = null;
let registeredWidgetId = '';
let shouldStickToBottom = true;
let scrollFrame: number | null = null;
let scrollGeneration = 0;

const STICKY_SCROLL_THRESHOLD = 48;
const QUEUED_SCROLL_FRAME = -1;

type VueAnswerRender = {
  answer: string;
  answerItem: VueMessage | undefined;
  renderFrame: number | null;
};

// Vue resolves custom trigger refs and getters separately.
const resolvedConfig = computed(() =>
  resolveContext7WidgetConfig(
    mergeContext7WidgetOptions({ ...defaults, customTrigger: undefined }, { ...props, customTrigger: undefined })
  )
);
const resolvedLibrary = computed(() => resolvedConfig.value.library);
const resolvedPosition = computed(() => resolvedConfig.value.position);
const resolvedCloseOnOutsideClick = computed(() => resolvedConfig.value.closeOnOutsideClick);
const resolvedLabels = computed(() => resolvedConfig.value.labels);
const resolvedCustomTrigger = computed(() => {
  const trigger = props.customTrigger ?? defaults.customTrigger;
  const value = toValue(trigger as MaybeRefOrGetter<Element | boolean | string | null | undefined>);
  if (value === true || isContext7WidgetTriggerElement(value)) return value;
  return normalizeContext7WidgetTrigger(value) || undefined;
});
const rendersManagedTrigger = computed(() => resolvedCustomTrigger.value === true);
const hasCustomTrigger = computed(() => rendersManagedTrigger.value || hasBoundExternalTrigger.value);
const customTriggerSelector = computed(() => {
  if (resolvedCustomTrigger.value === true) return `#${managedTriggerId}`;
  return typeof resolvedCustomTrigger.value === 'string' ? resolvedCustomTrigger.value : undefined;
});
const markdownOptions = computed(() => ({
  baseUrl: resolveContext7MarkdownBaseUrl(resolvedLibrary.value, resolvedConfig.value.linkBaseUrl),
  copyCodeLabel: resolvedLabels.value.copyCode
}));
const greeting = computed(() => {
  const text = resolvedConfig.value.initialMessage.replace(
    /\{library\}/g,
    resolvedLibrary.value || resolvedLabels.value.libraryFallback
  );
  return text && renderMarkdown(text, markdownOptions.value);
});
const widgetStyle = computed(() => ({
  '--c7-accent': resolvedConfig.value.color || undefined,
  '--c7-panel-height': resolvedConfig.value.panelHeight || undefined,
  '--c7-panel-width': resolvedConfig.value.panelWidth || undefined
}));

type CopyActionKey = HTMLButtonElement | VueMessage;

const copyActions = createContext7CopyActionController<CopyActionKey>({
  onChange(key, copied) {
    if ('kind' in key) {
      key.copied = copied;
      return;
    }
    syncContext7CopyButton(key, copied, resolvedLabels.value.copyCode, resolvedLabels.value.copied);
  }
});

const detail = (): Context7WidgetLifecycleEventDetail => ({
  library: resolvedLibrary.value,
  widget: root.value as HTMLElement,
  widgetId: resolvedConfig.value.widgetId
});

const renderCompletedMarkdown = createContext7CompletedMarkdownRenderer();

const nextMessageId = () => `c7m-${++messageCounter}`;

const engine = createContext7ConversationEngine({
  missingLibraryMessage: () => resolvedLabels.value.missingLibrary,
  nextMessageId,
  resolveConfig: () => ({ library: resolvedLibrary.value })
});

const reset = () => {
  engine.reset();
  renderBridge.clearActiveAnswer();
  copyActions.reset();
  displayItems.value = [];
  cancelScheduledScroll();
  shouldStickToBottom = true;
  scrollToBottom();
};

const openFrom = (target: EventTarget | null) => {
  if (target instanceof Element) activeAnchor = target;
  toggle();
};

const restoreFocus = () => {
  if (!root.value || isOpen.value) return;
  const target = lastFocus ?? getAnchorElement();
  if (target instanceof HTMLElement && target.isConnected) target.focus();
};

const commitOpen = (value: boolean) => {
  if (isOpen.value === value) return;
  const inline = resolvedPosition.value === 'inline';
  if (value) lastFocus = inline ? null : document.activeElement;
  else restoreContext7Panel(panel.value);
  isOpen.value = value;
  syncModalState();
  externalTrigger?.setAttribute('aria-expanded', String(value));
  if (!value) {
    unbindFloatingListeners();
    emit('close', detail());
    notifyState();
    if (inline) nextTick(restoreFocus);
    else restoreFocus();
    return;
  }

  bindFloatingListeners();
  emit('open', detail());
  notifyState();
  if (inline) return;
  nextTick(() => {
    updateAnchorPosition();
    if (isOpen.value) focusInput();
  });
};

const requestOpen = (value: boolean) => {
  if (isOpen.value === value) return;
  emit('update:open', value);
  if (props.open === undefined) commitOpen(value);
};

const openPanel = () => requestOpen(true);
const close = () => requestOpen(false);
const toggle = () => requestOpen(!isOpen.value);

const cancel = () => {
  engine.cancel();
  void nextTick(() => input.value?.focus());
};

const releaseModalState = () => {
  releaseModal?.();
  releaseModal = null;
};

const syncModalState = () => {
  releaseModalState();
  if (isOpen.value && resolvedPosition.value === 'center' && root.value) {
    releaseModal = acquireContext7Modal(root.value);
  }
};

const retry = async (): Promise<Context7WidgetSendResult> => {
  openPanel();
  const result = await engine.retry();
  if (!busy.value) input.value?.focus();
  return result;
};

const retryError = (id: string) => {
  displayItems.value = displayItems.value.filter((item) => item.id !== id);
  void retry();
};

const send = async (rawQuestion?: string): Promise<Context7WidgetSendResult> => {
  const question = (rawQuestion ?? draft.value).trim();
  if (question && !busy.value && resolvedLibrary.value) {
    openPanel();
    draft.value = '';
    void nextTick(resizeInput);
  }
  const result = await engine.send(question);
  if (!busy.value) input.value?.focus();
  return result;
};

const onConversationState = (state: Context7ConversationState) => {
  const moveFocus = state.busy && document.activeElement === input.value;
  busy.value = state.busy;
  if (!state.busy) {
    showTyping.value = false;
    renderBridge.clearActiveAnswer();
  }
  notifyState(state.messages);
  if (moveFocus) void nextTick(() => sendButton.value?.focus({ preventScroll: true }));
};

const renderQuestion = (event: Context7ConversationEvent<'c7:question'>): VueAnswerRender => {
  if (!event.detail.retry) displayItems.value.push({ ...event.detail.message, kind: 'message' });
  showTyping.value = true;
  scrollToBottom();
  return { answer: '', answerItem: undefined, renderFrame: null };
};

const renderAnswer = (event: Context7ConversationEvent<'c7:answer'>, render: VueAnswerRender) => {
  showTyping.value = false;
  render.answer = event.detail.answer;
  if (!render.answerItem) {
    render.answerItem = reactive<VueMessage>({
      content: '',
      id: nextMessageId(),
      kind: 'message',
      role: 'assistant',
      streaming: true
    });
    displayItems.value.push(render.answerItem);
  }
  render.renderFrame ??= requestRenderFrame(() => {
    render.renderFrame = null;
    render.answerItem!.content = render.answer;
    scrollToBottom();
  });
};

const flushAnswerRender = (render: VueAnswerRender, answer: string) => {
  cancelRenderFrame(render.renderFrame);
  render.renderFrame = null;
  if (render.answerItem) {
    render.answerItem.content = answer;
    render.answerItem.streaming = false;
    scrollToBottom();
  }
};

const clearAnswerRender = (render: VueAnswerRender) => {
  cancelRenderFrame(render.renderFrame);
};

const discardAnswerRender = (render: VueAnswerRender) => {
  cancelRenderFrame(render.renderFrame);
  if (render.answerItem) displayItems.value = displayItems.value.filter((item) => item !== render.answerItem);
};

const renderBridge = createContext7ConversationRenderBridge<VueAnswerRender>({
  clearAnswer: clearAnswerRender,
  discardAnswer: discardAnswerRender,
  emit(event) {
    emit(event.type.slice(3) as never, { ...detail(), ...event.detail });
  },
  flushAnswer: (render, event) => flushAnswerRender(render, event.detail.answer),
  onAnswer: renderAnswer,
  onError(event) {
    displayItems.value.push({
      html: buildContext7ErrorHtml(
        String(event.detail.error || resolvedLabels.value.errorFallback),
        resolvedLibrary.value,
        resolvedLabels.value
      ),
      id: nextMessageId(),
      kind: 'error',
      question: event.detail.question
    });
    scrollToBottom();
  },
  onQuestion: renderQuestion,
  onToolCall(event) {
    showTyping.value = false;
    appendToolCall(event.detail.toolCall);
  },
  onToolResult: (event) => updateToolResult(event.detail.toolResult)
});

const appendToolCall = (toolCall: Context7ToolCall) => {
  const id = nextMessageId();
  displayItems.value.push({
    contentId: `${panelId}-${id}-tool-result`,
    expanded: false,
    hasResult: false,
    id,
    kind: 'tool',
    query: getContext7ToolQuery(toolCall),
    result: '',
    toolCallId: toolCall.toolCallId
  });
  scrollToBottom();
};

const updateToolResult = (toolResult: Context7ToolResult) => {
  const item = displayItems.value.find(
    (candidate): candidate is ToolDisplayItem =>
      candidate.kind === 'tool' && candidate.toolCallId === toolResult.toolCallId
  );
  if (item) {
    const result = formatContext7ToolResult(toolResult.result);
    if (!result) return;
    item.hasResult = true;
    item.result = result;
  }
  scrollToBottom();
};

const scrollToBottom = () => {
  if (!shouldStickToBottom || scrollFrame !== null) return;
  scrollFrame = QUEUED_SCROLL_FRAME;
  const generation = scrollGeneration;

  void nextTick(() => {
    if (generation !== scrollGeneration) return;
    scrollFrame = requestRenderFrame(() => {
      if (generation !== scrollGeneration) return;
      scrollFrame = null;
      const element = messagesElement.value;
      if (shouldStickToBottom && element) element.scrollTop = element.scrollHeight;
    });
  });
};

const cancelScheduledScroll = () => {
  scrollGeneration += 1;
  if (scrollFrame !== QUEUED_SCROLL_FRAME) cancelRenderFrame(scrollFrame);
  scrollFrame = null;
};

const onMessagesScroll = () => {
  const element = messagesElement.value;
  if (!element) return;
  const wasSticky = shouldStickToBottom;
  shouldStickToBottom = element.scrollHeight - element.clientHeight - element.scrollTop <= STICKY_SCROLL_THRESHOLD;
  if (!wasSticky && shouldStickToBottom) scrollToBottom();
};

const resizeInput = () => {
  if (input.value) resizeContext7Input(input.value);
};

const suggest = (question: string) => {
  draft.value = question;
  focusInput();
  void nextTick(resizeInput);
};

const onDelegatedCopyClick = (event: Event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>('[data-c7-copy-code]');
  if (!button || !messagesElement.value?.contains(button)) return;
  event.stopPropagation();
  const code = button.closest('.c7-code-block')?.querySelector('code')?.textContent ?? '';
  void copyActions.copy(button, code);
};

const onBackdropClick = () => {
  if (resolvedPosition.value !== 'inline' && resolvedCloseOnOutsideClick.value) close();
};

const onDocumentPointerDown = (event: Event) => {
  if (!isOpen.value || !resolvedCloseOnOutsideClick.value || panel.value?.hasAttribute('data-expanded')) return;
  const path = event.composedPath();
  if (root.value && path.includes(root.value)) return;
  if (externalTrigger && path.includes(externalTrigger)) return;
  close();
};

const stopPanelKeyPropagation = (event: KeyboardEvent) => {
  if (panel.value?.contains(event.target as Node)) event.stopPropagation();
};

const onKeyDown = (event: KeyboardEvent) => {
  stopPanelKeyPropagation(event);
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault();
    if (!restoreContext7Panel(panel.value)) close();
    return;
  }
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.target === input.value && !busy.value) {
    event.preventDefault();
    void send();
    return;
  }
  if (event.key === 'Tab' && isOpen.value && resolvedPosition.value === 'center' && panel.value) {
    trapFocus(event, panel.value);
  }
};

const bindExternalTrigger = () => {
  unbindExternalTrigger();
  const trigger = resolvedCustomTrigger.value;
  if (!trigger || trigger === true) return;

  const resolution = resolveContext7CustomTrigger(trigger, false);

  if (resolution.element?.isConnected) {
    externalTrigger = resolution.element;
    externalTrigger.addEventListener('click', onExternalTriggerClick);
    externalTriggerAccessibility = captureTriggerAccessibility(externalTrigger);
    externalTrigger.setAttribute('aria-controls', panelId);
    externalTrigger.setAttribute('aria-haspopup', 'dialog');
    externalTrigger.setAttribute('aria-expanded', String(isOpen.value));
    hasBoundExternalTrigger.value = true;
    customTriggerWarningKey = '';
  } else {
    warnExternalTriggerBindingFailure(trigger, resolution.invalidSelector);
  }

  if (!resolution.invalidSelector) observeExternalTrigger();
};

const unbindExternalTrigger = () => {
  customTriggerObserver?.disconnect();
  customTriggerObserver = null;
  if (activeAnchor === externalTrigger) activeAnchor = null;
  externalTrigger?.removeEventListener('click', onExternalTriggerClick);
  if (externalTriggerAccessibility) restoreTriggerAccessibility(externalTriggerAccessibility);
  externalTriggerAccessibility = null;
  externalTrigger = null;
  hasBoundExternalTrigger.value = false;
};

const observeExternalTrigger = () => {
  if (typeof MutationObserver !== 'function') return;

  customTriggerObserver = new MutationObserver(() => {
    if (externalTrigger?.isConnected) return;
    bindExternalTrigger();
    if (isOpen.value) {
      bindFloatingListeners();
      updateAnchorPosition();
    }
  });
  customTriggerObserver.observe(document.documentElement, { childList: true, subtree: true });
};

const warnExternalTriggerBindingFailure = (trigger: Element | string, invalidSelector: boolean) => {
  const warningKey = typeof trigger === 'string' ? trigger : 'element';
  if (customTriggerWarningKey === warningKey) return;
  customTriggerWarningKey = warningKey;

  if (typeof trigger !== 'string') {
    console.warn('[Context7 Widget] Custom trigger element is not connected. Keeping the built-in launcher visible.');
    return;
  }

  if (invalidSelector) {
    console.warn(`[Context7 Widget] Invalid custom trigger selector: ${trigger}`);
    return;
  }

  console.warn(
    `[Context7 Widget] Custom trigger selector was not found: ${trigger}. Keeping the built-in launcher visible.`
  );
};

const onExternalTriggerClick = (event: Event) => {
  event.preventDefault();
  openFrom(event.currentTarget);
};

const scheduleAnchorPositionUpdate = () => {
  if (!isOpen.value || floatingLayoutFrame !== null) return;
  floatingLayoutFrame = requestRenderFrame(() => {
    floatingLayoutFrame = null;
    if (isOpen.value) updateAnchorPosition();
  });
};

const onFloatingLayout = (event: Event) => {
  if (event.type === 'scroll' && root.value && event.composedPath().includes(root.value)) return;
  scheduleAnchorPositionUpdate();
};

const bindFloatingListeners = () => {
  unbindFloatingListeners();
  if (resolvedPosition.value === 'inline') return;
  if (resolvedCloseOnOutsideClick.value) {
    document.addEventListener('pointerdown', onDocumentPointerDown, true);
  }
  if (resolvedPosition.value === 'anchor') {
    window.addEventListener('resize', onFloatingLayout);
    window.addEventListener('scroll', onFloatingLayout, true);
    floatingViewport = window.visualViewport;
    floatingViewport?.addEventListener('resize', onFloatingLayout);
    floatingViewport?.addEventListener('scroll', onFloatingLayout);

    if (typeof ResizeObserver === 'function') {
      floatingResizeObserver = new ResizeObserver(scheduleAnchorPositionUpdate);
      const anchor = getAnchorElement();
      if (anchor) floatingResizeObserver.observe(anchor);
      if (panel.value) floatingResizeObserver.observe(panel.value);
    }
  }
};

const unbindFloatingListeners = () => {
  document.removeEventListener('pointerdown', onDocumentPointerDown, true);
  window.removeEventListener('resize', onFloatingLayout);
  window.removeEventListener('scroll', onFloatingLayout, true);
  floatingViewport?.removeEventListener('resize', onFloatingLayout);
  floatingViewport?.removeEventListener('scroll', onFloatingLayout);
  floatingViewport = null;
  floatingResizeObserver?.disconnect();
  floatingResizeObserver = null;
  cancelRenderFrame(floatingLayoutFrame);
  floatingLayoutFrame = null;
};

const getAnchorElement = (): Element | null =>
  (activeAnchor?.isConnected ? activeAnchor : null) ??
  managedTrigger.value ??
  (externalTrigger?.isConnected ? externalTrigger : null) ??
  launcher.value;

const updateAnchorPosition = () =>
  _updateAnchorPosition(resolvedPosition.value, getAnchorElement(), panel.value, root.value?.style);

const register = () => {
  const widgetId = resolvedConfig.value.widgetId;
  if (registeredWidgetId && registeredWidgetId !== widgetId) {
    unregisterVueContext7Widget(registeredWidgetId, exposed);
  }
  registerVueContext7Widget(widgetId, exposed);
  registeredWidgetId = widgetId;
};

const getMessages = () => engine.getMessages();

const currentState = (messages = getMessages()) => ({ busy: busy.value, messages, open: isOpen.value });

const notifyState = (messages?: readonly Context7Message[]) => {
  if (stateListeners.size === 0) return;
  const state = currentState(messages);
  for (const listener of stateListeners) callContext7ListenerSafely(listener, state);
};

function subscribe(listener: Context7WidgetStateListener): () => void {
  stateListeners.add(listener);
  callContext7ListenerSafely(listener, currentState());
  return () => stateListeners.delete(listener);
}

const unsubscribeEngineState = engine.subscribe(onConversationState, { includeTransient: false });
const unsubscribeEngineEvents = engine.subscribeEvents((event) => renderBridge.handleEvent(event));

const exposed: Context7WidgetExpose = {
  get element() {
    return root.value;
  },
  cancel,
  close,
  getMessages,
  isBusy: () => busy.value,
  isOpen: () => isOpen.value,
  open: openPanel,
  reset,
  retry,
  send,
  subscribe,
  toggle
};

watch([resolvedLibrary, () => resolvedConfig.value.initialMessage], reset);
watch(
  resolvedCustomTrigger,
  () => {
    bindExternalTrigger();
    activeAnchor = null;
  },
  { flush: 'post' }
);
watch(
  () => resolvedConfig.value.defaultOpen,
  (value) => {
    if (value && props.open === undefined) openPanel();
  }
);
watch(
  () => resolvedConfig.value.expandable,
  (enabled) => {
    if (!enabled) restoreContext7Panel(panel.value);
  }
);
watch(resolvedPosition, () => {
  syncModalState();
  if (isOpen.value) {
    bindFloatingListeners();
    updateAnchorPosition();
  }
});
watch(resolvedCloseOnOutsideClick, () => {
  if (isOpen.value) bindFloatingListeners();
});
watch(() => resolvedConfig.value.widgetId, register);
watch(
  () => props.open,
  (value) => {
    if (value !== undefined) commitOpen(value);
  }
);

onMounted(() => {
  reset();
  bindExternalTrigger();
  register();
  emit('ready', detail());
  if (props.open !== undefined) commitOpen(props.open);
  else if (resolvedConfig.value.defaultOpen) openPanel();
});

onBeforeUnmount(() => {
  restoreContext7Panel(panel.value);
  engine.cancel();
  cancelScheduledScroll();
  copyActions.reset(false);
  unsubscribeEngineState();
  unsubscribeEngineEvents();
  unbindFloatingListeners();
  unbindExternalTrigger();
  releaseModalState();
  stateListeners.clear();
  if (registeredWidgetId) unregisterVueContext7Widget(registeredWidgetId, exposed);
});

defineExpose(exposed);

const focusInput = () => {
  input.value?.focus({ preventScroll: true });
};
</script>
