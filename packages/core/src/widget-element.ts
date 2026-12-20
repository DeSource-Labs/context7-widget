import { optionAttributes } from './attributes.js';
import { context7WidgetDefaults, resolveContext7WidgetConfig } from './config.js';
import { context7CopyIconsHtml, createContext7CopyActionController, syncContext7CopyButton } from './copy-action.js';
import {
  cancelRenderFrame,
  captureTriggerAccessibility,
  isContext7WidgetTriggerElement,
  requestRenderFrame,
  resizeContext7Input,
  resolveContext7CustomTrigger,
  restoreTriggerAccessibility,
  trapFocus,
  updateAnchorPosition
} from './dom.js';
import { createContext7ConversationEngine } from './engine.js';
import { renderWidgetFooter } from './footer.js';
import { escapeHtml, renderMarkdown, resolveContext7MarkdownBaseUrl } from './markdown.js';
import { acquireContext7Modal, restoreContext7Panel, toggleContext7Expansion } from './modal.js';
import { createContext7ConversationRenderBridge, formatContext7ToolResult, getContext7ToolQuery } from './renderer.js';
import { buildContext7ErrorHtml } from './runtime.js';
import { widgetStyles } from './styles.js';
import type {
  Context7ConversationEvent,
  Context7Message,
  Context7ToolCall,
  Context7ToolResult,
  Context7TriggerA11yState,
  Context7WidgetApi,
  Context7WidgetConfig,
  Context7WidgetEventDetailFor,
  Context7WidgetEventName,
  Context7WidgetEventPayload,
  Context7WidgetLabels,
  Context7WidgetSendResult,
  Context7WidgetTrigger
} from './types.js';

const registry = new Map<string, Context7WidgetElement>();
const registryStacks = new Map<string, Context7WidgetElement[]>();
const BaseHTMLElement = typeof HTMLElement === 'undefined' ? (class {} as typeof HTMLElement) : HTMLElement;
const INITIAL_MESSAGE_ATTRIBUTES = new Set(['data-initial-message', 'data-welcome-message', 'initial-message']);
const LIBRARY_ATTRIBUTES = new Set(['data-library', 'library']);
const STICKY_SCROLL_THRESHOLD = 48;

let globalApiInstalled = false;
let instanceCounter = 0;
let sharedWidgetStyleSheet: CSSStyleSheet | false | undefined;

interface WidgetElements {
  readonly backdrop: HTMLElement;
  readonly branding: HTMLElement;
  readonly closeButton: HTMLButtonElement;
  readonly context7Attribution: HTMLAnchorElement;
  readonly deSourceLabsAttribution: HTMLAnchorElement;
  readonly enhancedBy: HTMLElement;
  readonly expand: HTMLButtonElement;
  readonly icon: HTMLImageElement;
  readonly form: HTMLFormElement;
  readonly input: HTMLTextAreaElement;
  readonly launcher: HTMLButtonElement;
  readonly launcherLabel: HTMLElement;
  readonly messages: HTMLElement;
  readonly panel: HTMLDialogElement;
  readonly poweredBy: HTMLElement;
  readonly sendButton: HTMLButtonElement;
  readonly title: HTMLElement;
}

interface WidgetAnswerRender {
  answer: string;
  answerElement: HTMLElement | null;
  renderFrame: number | null;
  readonly typing: HTMLElement;
}

export class Context7WidgetElement extends BaseHTMLElement {
  static readonly observedAttributes = [
    ...optionAttributes.flatMap(([, name, dataName]) => [name, dataName]),
    'data-welcome-message'
  ];

  private _activeAnchorElement: Element | null = null;
  private _config: Context7WidgetConfig = context7WidgetDefaults;
  private _conversationInitialized = false;
  private readonly _copyActions = createContext7CopyActionController<HTMLButtonElement>({
    onChange: (button, copied) => this._syncCopyButton(button, copied)
  });
  private readonly _copyValues = new WeakMap<HTMLButtonElement, string>();
  private _customTriggerElement: Element | null = null;
  private _labelsInput: Partial<Context7WidgetLabels> | undefined;
  private _customTriggerObserver: MutationObserver | null = null;
  private _customTriggerWarningKey: string | null = '';
  private readonly _engine = createContext7ConversationEngine({
    missingLibraryMessage: () => this._config.labels.missingLibrary,
    nextMessageId: () => this._nextMessageId(),
    resolveConfig: () => this._config
  });
  private readonly _elements: WidgetElements;
  private _layoutFrame: number | null = null;
  private _resizeObserver: ResizeObserver | null = null;
  private _viewport: VisualViewport | null = null;
  private _lastFocus: Element | null = null;
  private _messageCounter = 0;
  private _releaseModal: (() => void) | null = null;
  private readonly _panelId = `context7-widget-panel-${++instanceCounter}`;
  private readonly _reflectedConfigAttributes = new Set<string>();
  private readonly _reflectingConfigAttributes = new Set<string>();
  private _registeredId = '';
  private _renderedBusy: boolean | undefined;
  private readonly _root: ShadowRoot;
  private readonly _renderBridge = createContext7ConversationRenderBridge<WidgetAnswerRender>({
    clearAnswer: (render) => this._clearAnswerRender(render),
    discardAnswer: (render) => {
      this._clearAnswerRender(render);
      render.answerElement?.remove();
    },
    emit: (event) => this._emit(event.type, event.detail),
    flushAnswer: (render, event) => this._flushAnswerRender(render, event.detail.answer),
    onAnswer: (event, render) => this._renderAnswer(event, render),
    onError: (event) => this._appendError(String(event.detail.error || this._config.labels.errorFallback)),
    onQuestion: (event) => this._renderQuestion(event),
    onToolCall: (event, render) => {
      render?.typing.remove();
      this._appendToolCall(event.detail.toolCall);
    },
    onToolResult: (event) => this._updateToolResult(event.detail.toolResult)
  });
  private readonly _toolCalls = new Map<string, HTMLElement>();
  private _autoScroll = true;
  private _triggerAccessibilityState: Context7TriggerA11yState | null = null;
  private _triggerElement: Element | null = null;

  private readonly _onCustomTrigger = (event: Event) => {
    event.preventDefault();
    this._activeAnchorElement = this._triggerElement;
    this.toggle();
  };

  private readonly _onDocumentPointerDown = (event: Event) => {
    if (!this.isOpen() || !this._config.closeOnOutsideClick) return;

    const path = event.composedPath();
    if (path.includes(this)) return;
    if (this._triggerElement && path.includes(this._triggerElement)) return;

    this.close();
  };

  private readonly _onLayout = (event: Event) => {
    if (event.type === 'scroll' && event.composedPath().includes(this)) return;
    this._scheduleAnchorUpdate();
  };

  private readonly _onDelegatedCopyClick = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('[data-c7-copy-answer], [data-c7-copy-code]');
    if (!button || !this._elements.messages.contains(button)) return;
    event.stopPropagation();

    const value =
      button.dataset.c7CopyCode !== undefined
        ? (button.closest('.c7-code-block')?.querySelector('code')?.textContent ?? '')
        : (this._copyValues.get(button) ?? '');
    void this._copyActions.copy(button, value);
  };

  constructor() {
    super();
    this._root = this.attachShadow({ mode: 'open' });
    this._renderShell();
    this._elements = collectWidgetElements(this._root);
    this._bindEvents();
    this._engine.subscribe(
      (state) => {
        this._setBusy(state.busy);
        if (!state.busy) this._renderBridge.clearActiveAnswer();
      },
      { includeTransient: false }
    );
    this._engine.subscribeEvents((event) => this._renderBridge.handleEvent(event));
  }

  get customTrigger(): Context7WidgetTrigger | '' {
    return this._customTriggerElement ?? this._config.customTrigger;
  }

  set customTrigger(value: Context7WidgetTrigger | null | undefined) {
    this._customTriggerElement = isContext7WidgetTriggerElement(value) ? value : null;
    if (typeof value === 'string' && value) {
      this.setAttribute('custom-trigger', value);
    } else {
      this.removeAttribute('custom-trigger');
      delete this.dataset.customTrigger;
    }

    this._config = readConfig(this, this._reflectedConfigAttributes, this._labelsInput);
    if (!this.isConnected) return;

    this._applyConfig();
    this._bindCustomTrigger();
    if (this.isOpen()) this._bindFloatingListeners();
  }

  get labels(): Context7WidgetLabels {
    return this._config.labels;
  }

  set labels(value: Partial<Context7WidgetLabels> | null | undefined) {
    this._labelsInput = value ?? undefined;
    this._refreshConfig();
  }

  connectedCallback(): void {
    this._refreshConfig();
    this._applyConfig();
    this._bindCustomTrigger();
    if (!this._conversationInitialized) this.reset();
    this._register();
    this._emit('c7:ready');
    if (this.isOpen()) {
      this._syncExpandedState();
      this._bindFloatingListeners();
    } else if (this._config.defaultOpen) {
      this.open();
    }
  }

  disconnectedCallback(): void {
    restoreContext7Panel(this._elements.panel);
    this.cancel();
    this._copyActions.reset(false);
    this._releaseModalState();
    this._unbindFloatingListeners();
    this._unbindCustomTrigger();
    this._unregister();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (this._reflectingConfigAttributes.has(name)) return;
    this._reflectedConfigAttributes.delete(name);
    const previousLibrary = this._config.library;
    this._refreshConfig();

    if (!this.isConnected) return;

    this._applyConfig();
    this._bindCustomTrigger();
    this._register();

    if (
      (LIBRARY_ATTRIBUTES.has(name) && previousLibrary !== this._config.library) ||
      INITIAL_MESSAGE_ATTRIBUTES.has(name)
    ) {
      this.cancel();
      this.reset();
    }

    if ((name === 'suggestions' || name === 'data-suggestions') && !this.getMessages().length)
      this._renderSuggestions();

    if (this._config.defaultOpen && !this.isOpen()) {
      this.open();
    } else if (this.isOpen()) {
      this._bindFloatingListeners();
    }
  }

  open(): void {
    if (this.isOpen()) return;
    const focused = this._root.activeElement ?? document.activeElement;
    this._lastFocus = this._config.position === 'inline' || focused === this._getAnchorElement() ? null : focused;
    this.setAttribute('open', '');
    this._syncModalState();
    this._syncExpandedState();
    this._bindFloatingListeners();
    this._emit('c7:open');
    if (this._config.position === 'inline') return;
    requestRenderFrame(() => {
      if (this.isConnected && this.isOpen()) this._elements.input.focus({ preventScroll: true });
    });
  }

  close(): void {
    if (!this.isOpen()) return;
    restoreContext7Panel(this._elements.panel);
    this.removeAttribute('open');
    this._releaseModalState();
    this._syncExpandedState();
    this._unbindFloatingListeners();
    this._emit('c7:close');

    if (this.isOpen()) return;
    const target = this._lastFocus ?? this._getAnchorElement();
    if (target instanceof HTMLElement && target.isConnected) target.focus();
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  isOpen(): boolean {
    return this.hasAttribute('open');
  }

  isBusy(): boolean {
    return this._engine.isBusy();
  }

  getMessages(): readonly Context7Message[] {
    return this._engine.getMessages();
  }

  reset(): void {
    this._engine.reset();
    this._renderBridge.clearActiveAnswer();
    this._copyActions.reset(false);
    this._toolCalls.clear();
    this._autoScroll = true;
    this._elements.messages.innerHTML = '';
    const intro = this._config.initialMessage.replace(
      /\{library\}/g,
      this._config.library || this._config.labels.libraryFallback
    );
    if (intro) this._appendMessage('assistant', this._renderMarkdown(intro));
    this._renderSuggestions();
    if (this._conversationInitialized) this._elements.messages.scrollTop = 0;
    this._conversationInitialized = true;
  }

  private _renderSuggestions(): void {
    const { messages, input } = this._elements;
    messages.querySelector('.c7-suggestions')?.remove();
    if (!this._config.suggestions.length) return;
    const row = document.createElement('div');
    row.className = 'c7-suggestions';
    for (const question of this._config.suggestions) {
      const button = document.createElement('button');
      button.className = 'c7-suggestion';
      button.type = 'button';
      button.textContent = question;
      button.addEventListener('click', () => {
        input.value = question;
        resizeContext7Input(input);
        input.focus();
      });
      row.append(button);
    }
    messages.append(row);
  }

  async retry(): Promise<Context7WidgetSendResult> {
    this.open();
    const result = await this._engine.retry();
    if (!this.isBusy()) this._elements.input.focus();
    return result;
  }

  cancel(): void {
    this._engine.cancel();
    this._elements.input.focus();
  }

  async send(rawQuestion?: string): Promise<Context7WidgetSendResult> {
    const question = (rawQuestion ?? this._elements.input.value).trim();
    if (question && !this.isBusy() && this._config.library) {
      this.open();
      this._elements.input.value = '';
      resizeContext7Input(this._elements.input);
    }
    const result = await this._engine.send(question);
    if (!this.isBusy()) this._elements.input.focus();
    return result;
  }

  private _renderShell(): void {
    const styleElement = adoptSharedWidgetStyles(this._root) ? '' : `<style>${widgetStyles}</style>`;
    this._root.innerHTML = `
      ${styleElement}
      <div class="c7-backdrop" data-c7-backdrop part="backdrop"></div>
      <dialog class="c7-panel" id="${this._panelId}" part="panel">
        <header class="c7-header" part="header">
          <img class="c7-header-icon" part="header-icon" hidden alt="">
          <div class="c7-title" data-c7-title part="title"></div>
          <button class="c7-expand" part="expand-button" type="button" hidden></button>
          <button class="c7-close" data-c7-close part="close-button" type="button"></button>
        </header>
        <div
          aria-live="polite"
          aria-relevant="additions text"
          class="c7-messages"
          data-c7-messages
          part="messages"
          role="log"
        ></div>
        <form class="c7-composer" data-c7-form part="composer">
          <textarea autocomplete="off" class="c7-input" data-c7-input part="input" rows="1"></textarea>
          <button class="c7-send" data-c7-send part="send-button" type="submit"></button>
        </form>
        ${renderWidgetFooter()}
      </dialog>
      <button
        aria-controls="${this._panelId}"
        aria-expanded="false"
        aria-haspopup="dialog"
        class="c7-launcher"
        data-c7-launcher
        part="launcher"
        type="button"
      >
      <span class="c7-launcher-label" data-c7-launcher-label></span></button>
    `;
  }

  private _bindEvents(): void {
    const { backdrop, launcher, closeButton, form, input, messages, panel } = this._elements;
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop && this._config.closeOnOutsideClick) this.close();
    });
    launcher.addEventListener('click', () => {
      this._activeAnchorElement = launcher;
      this.toggle();
    });
    this._elements.expand.addEventListener('click', () =>
      toggleContext7Expansion(panel, this._config.labels, this._config.closeOnOutsideClick)
    );
    closeButton.addEventListener('click', () => this.close());
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (this.isBusy()) this.cancel();
      else void this.send();
    });
    input.addEventListener('input', () => resizeContext7Input(input));
    messages.addEventListener('click', this._onDelegatedCopyClick);
    messages.addEventListener('scroll', () => {
      this._autoScroll = messages.scrollHeight - messages.scrollTop - messages.clientHeight <= STICKY_SCROLL_THRESHOLD;
    });

    const stopPanelKeyPropagation = (event: Event) => {
      if (panel.contains(event.target as Node)) event.stopPropagation();
    };
    this._root.addEventListener('keydown', (event) => {
      stopPanelKeyPropagation(event);
      const { key, shiftKey, isComposing } = event as KeyboardEvent;
      if (key === 'Escape' && this.isOpen()) {
        event.preventDefault();
        if (!restoreContext7Panel(panel)) this.close();
      } else if (key === 'Enter' && !shiftKey && !isComposing && event.target === input && !this.isBusy()) {
        event.preventDefault();
        form.requestSubmit();
      } else if (key === 'Tab' && this.isOpen() && this._config.position === 'center') {
        trapFocus(event as KeyboardEvent, panel);
      }
    });
    this._root.addEventListener('keyup', stopPanelKeyPropagation);
    this._root.addEventListener('keypress', stopPanelKeyPropagation);
  }

  private _refreshConfig(): void {
    this._config = readConfig(this, this._reflectedConfigAttributes, this._labelsInput);
    if (this.isConnected) this._updateStaticText();
  }

  private _applyConfig(): void {
    syncStyleProperty(this, '--c7-accent', this._config.color);
    this._reflectConfigAttribute('message-style', this._config.messageStyle);
    syncStyleProperty(this, '--c7-panel-height', this._config.panelHeight);
    syncStyleProperty(this, '--c7-panel-width', this._config.panelWidth);

    this._reflectConfigAttribute('launcher-variant', this._config.launcherVariant);
    this._reflectConfigAttribute('position', this._config.position);
    this._reflectConfigAttribute('preset', this._config.preset);
    this._reflectConfigAttribute('theme', this._config.theme);
    this.toggleAttribute('backdrop-active', this._config.backdrop);
    if (this.isOpen()) this._syncModalState();
  }

  private _updateStaticText(): void {
    const { _elements: elements, _config: config } = this;
    const { labels } = config;
    elements.title.textContent = config.title;
    elements.icon.hidden = !config.headerIcon;
    if (!config.headerIcon) elements.icon.removeAttribute('src');
    else if (elements.icon.getAttribute('src') !== config.headerIcon) elements.icon.src = config.headerIcon;
    if (!config.expandable) restoreContext7Panel(elements.panel);
    const expanded = elements.panel.hasAttribute('data-expanded');
    elements.expand.hidden = !config.expandable;
    elements.expand.ariaLabel = expanded ? labels.restore : labels.expand;
    elements.input.placeholder = config.placeholder;
    elements.input.ariaLabel = labels.input;
    elements.closeButton.ariaLabel = labels.close;
    elements.messages.ariaLabel = labels.conversation;
    elements.launcherLabel.textContent = config.launcherLabel;
    elements.launcher.ariaLabel = config.launcherLabel;
    elements.panel.ariaLabel = config.title;
    elements.panel.ariaModal = String(expanded || config.position === 'center');
    elements.branding.ariaLabel = labels.branding;
    for (const key of ['context7Attribution', 'deSourceLabsAttribution'] as const) {
      elements[key].ariaLabel = labels[key];
      elements[key].title = labels[key];
    }
    elements.poweredBy.textContent = labels.poweredBy;
    elements.enhancedBy.textContent = labels.enhancedBy;
    for (const button of elements.messages.querySelectorAll<HTMLButtonElement>(
      '[data-c7-copy-answer], [data-c7-copy-code]'
    )) {
      this._syncCopyButton(button, this._copyActions.isCopied(button));
    }
    this._setBusy(this.isBusy(), true);
  }

  private _reflectConfigAttribute(name: string, value: string): void {
    if (this.getAttribute(name) === value) return;
    this._reflectedConfigAttributes.add(name);
    this._reflectingConfigAttributes.add(name);
    this.setAttribute(name, value);
    this._reflectingConfigAttributes.delete(name);
  }

  private _renderQuestion(event: Context7ConversationEvent<'c7:question'>): WidgetAnswerRender | null {
    const detail = event.detail;
    this._elements.messages.querySelector('.c7-suggestions')?.remove();
    if (!detail.retry) this._appendMessage('user', escapeHtml(detail.question), detail.message.id);
    return event.request
      ? {
          answer: '',
          answerElement: null,
          renderFrame: null,
          typing: this._appendTyping()
        }
      : null;
  }

  private _renderAnswer(event: Context7ConversationEvent<'c7:answer'>, render: WidgetAnswerRender): void {
    if (!render.answerElement) {
      render.typing.remove();
      render.answerElement = this._appendMessage('assistant', '');
    }
    const message = render.answerElement;
    render.answer = event.detail.answer;
    render.renderFrame ??= requestRenderFrame(() => {
      render.renderFrame = null;
      message.textContent = render.answer;
      this._scrollToBottom();
    });
  }

  private _flushAnswerRender(render: WidgetAnswerRender, answer: string): void {
    if (answer && !render.answerElement) render.answerElement = this._appendMessage('assistant', '');
    if (render.answerElement) {
      render.answerElement.innerHTML = this._renderMarkdown(answer);
      this._addAnswerActions(render.answerElement, answer);
      this._scrollToBottom();
    }
  }

  private _clearAnswerRender(render: WidgetAnswerRender): void {
    cancelRenderFrame(render.renderFrame);
    render.typing.remove();
  }

  private _renderMarkdown(content: string): string {
    return renderMarkdown(content, {
      baseUrl: resolveContext7MarkdownBaseUrl(this._config.library, this._config.linkBaseUrl),
      copyCodeLabel: this._config.labels.copyCode
    });
  }

  private _appendMessage(role: 'assistant' | 'user', html: string, id = this._nextMessageId()): HTMLElement {
    const message = document.createElement('div');
    message.className = `c7-message c7-message--${role}`;
    message.dataset.messageId = id;
    message.setAttribute('part', `message ${role}-message`);
    message.innerHTML = html;
    this._elements.messages.append(message);
    return message;
  }

  private _addAnswerActions(message: HTMLElement, answer: string): void {
    if (!answer || message.querySelector('[data-c7-copy-answer]')) return;
    const button = document.createElement('button');
    button.className = 'c7-copy-answer';
    button.type = 'button';
    button.dataset.c7CopyAnswer = '';
    button.setAttribute('part', 'answer-copy');
    button.innerHTML = context7CopyIconsHtml;
    this._syncCopyButton(button, false);
    this._copyValues.set(button, answer);
    message.append(button);
  }

  private _syncCopyButton(button: HTMLButtonElement, copied: boolean): void {
    const copyLabel =
      button.dataset.c7CopyCode !== undefined ? this._config.labels.copyCode : this._config.labels.copyAnswer;
    syncContext7CopyButton(button, copied, copyLabel, this._config.labels.copied);
  }

  private _appendError(message: string): void {
    const error = document.createElement('div');
    error.className = 'c7-message c7-message--error';
    error.setAttribute('part', 'message error-message');
    error.setAttribute('role', 'alert');
    const content = document.createElement('div');
    content.innerHTML = buildContext7ErrorHtml(message, this._config.library, this._config.labels);
    const retry = document.createElement('button');
    retry.className = 'c7-retry';
    retry.type = 'button';
    retry.textContent = this._config.labels.retry;
    retry.addEventListener('click', () => {
      error.remove();
      void this.retry();
    });
    error.append(content, retry);
    this._elements.messages.append(error);
    this._scrollToBottom();
  }

  private _appendTyping(): HTMLElement {
    const typing = document.createElement('output');
    typing.className = 'c7-typing';
    typing.setAttribute('part', 'typing');
    typing.ariaLabel = this._config.labels.responding;
    typing.innerHTML =
      '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
    this._elements.messages.append(typing);
    this._scrollToBottom();
    return typing;
  }

  private _appendToolCall(toolCall: Context7ToolCall): void {
    const tool = document.createElement('div');
    const query = getContext7ToolQuery(toolCall);
    tool.className = 'c7-tool-call';
    tool.setAttribute('part', 'tool-call');
    tool.innerHTML = `
      <div class="c7-tool-header">
        <span>${escapeHtml(this._config.labels.searching)}: ${escapeHtml(query)}</span>
        <span class="c7-spinner" data-c7-tool-spinner aria-hidden="true"></span>
      </div>
    `;
    this._toolCalls.set(toolCall.toolCallId, tool);
    this._elements.messages.append(tool);
    this._scrollToBottom();
  }

  private _updateToolResult(toolResult: Context7ToolResult): void {
    const tool = this._toolCalls.get(toolResult.toolCallId);
    if (!tool) return;

    tool.querySelector('[data-c7-tool-spinner]')?.remove();

    const result = formatContext7ToolResult(toolResult.result);

    if (!result) return;

    const wrapper = document.createElement('div');
    const resultId = `${this._panelId}-${this._nextMessageId()}-tool-result`;
    wrapper.className = 'c7-tool-result';
    wrapper.innerHTML = `
      <button
        aria-controls="${resultId}"
        aria-expanded="false"
        class="c7-tool-toggle"
        part="tool-toggle"
        type="button"
      >
        <span>${escapeHtml(this._config.labels.viewResults)}</span></button>
      <section aria-label="${escapeHtml(this._config.labels.searchResults)}" class="c7-tool-content" hidden id="${resultId}">
        <pre>${escapeHtml(result)}</pre>
      </section>
    `;

    const toggle = wrapper.querySelector<HTMLButtonElement>('.c7-tool-toggle');
    const content = wrapper.querySelector<HTMLElement>('.c7-tool-content');
    toggle?.addEventListener('click', () => {
      if (!content) return;
      const isExpanded = toggle.ariaExpanded === 'true';
      toggle.ariaExpanded = String(!isExpanded);
      content.hidden = isExpanded;
      const label = toggle.querySelector('span');
      if (label) label.textContent = isExpanded ? this._config.labels.viewResults : this._config.labels.hideResults;
    });

    tool.append(wrapper);
    this._scrollToBottom();
  }

  private _setBusy(isBusy: boolean, force = false): void {
    const { input, panel, sendButton } = this._elements;
    if (!force && this._renderedBusy === isBusy) return;
    this._renderedBusy = isBusy;
    const moveFocus = isBusy && this._root.activeElement === input;
    input.readOnly = isBusy;
    panel.ariaBusy = String(isBusy);
    sendButton.ariaLabel = isBusy ? this._config.labels.stopResponse : this._config.labels.sendQuestion;
    if (moveFocus) sendButton.focus({ preventScroll: true });
  }

  private _syncModalState(): void {
    this._releaseModalState();
    if (this.isOpen() && this._config.position === 'center' && this.isConnected) {
      this._releaseModal = acquireContext7Modal(this);
    }
  }

  private _releaseModalState(): void {
    this._releaseModal?.();
    this._releaseModal = null;
  }

  private _scrollToBottom(): void {
    const { messages } = this._elements;
    if (!this._autoScroll) return;
    messages.scrollTop = messages.scrollHeight;
  }

  private _bindFloatingListeners(): void {
    this._unbindFloatingListeners();
    if (this._config.position === 'inline') return;
    if (this._config.closeOnOutsideClick) {
      document.addEventListener('pointerdown', this._onDocumentPointerDown, true);
    }

    if (this._config.position === 'anchor') {
      window.addEventListener('resize', this._onLayout);
      window.addEventListener('scroll', this._onLayout, true);
      this._viewport = window.visualViewport;
      this._viewport?.addEventListener('resize', this._onLayout);
      this._viewport?.addEventListener('scroll', this._onLayout);

      if (typeof ResizeObserver === 'function') {
        this._resizeObserver = new ResizeObserver(() => this._scheduleAnchorUpdate());
        const anchor = this._getAnchorElement();
        this._resizeObserver.observe(anchor);
        this._resizeObserver.observe(this._elements.panel);
      }
      this._updateAnchorPosition();
    }
  }

  private _unbindFloatingListeners(): void {
    document.removeEventListener('pointerdown', this._onDocumentPointerDown, true);
    window.removeEventListener('resize', this._onLayout);
    window.removeEventListener('scroll', this._onLayout, true);
    this._viewport?.removeEventListener('resize', this._onLayout);
    this._viewport?.removeEventListener('scroll', this._onLayout);
    this._viewport = null;
    this._resizeObserver?.disconnect();
    this._resizeObserver = null;
    cancelRenderFrame(this._layoutFrame);
    this._layoutFrame = null;
  }

  private _scheduleAnchorUpdate(): void {
    if (!this.isOpen() || this._layoutFrame !== null) return;

    this._layoutFrame = requestRenderFrame(() => {
      this._layoutFrame = null;
      if (this.isOpen()) this._updateAnchorPosition();
    });
  }

  private _updateAnchorPosition(): void {
    updateAnchorPosition(this._config.position, this._getAnchorElement(), this._elements.panel, this.style);
  }

  private _getAnchorElement(): Element {
    if (this._activeAnchorElement?.isConnected) return this._activeAnchorElement;
    if (this._triggerElement?.isConnected) return this._triggerElement;
    return this._elements.launcher;
  }

  private _bindCustomTrigger(): void {
    this._unbindCustomTrigger();

    const trigger = this.customTrigger;
    if (!trigger) return;

    const resolution = resolveContext7CustomTrigger(trigger, false);
    const element = resolution.element;

    if (element?.isConnected) {
      this._triggerElement = element;
      element.addEventListener('click', this._onCustomTrigger);
      this._triggerAccessibilityState = captureTriggerAccessibility(element);
      element.setAttribute('aria-controls', this._panelId);
      element.ariaHasPopup = 'dialog';
      element.ariaExpanded = String(this.isOpen());
      this.toggleAttribute('custom-trigger-active', element.isConnected);
      this._customTriggerWarningKey = '';
    } else {
      this._warnCustomTriggerBindingFailure(trigger, resolution.invalidSelector);
    }

    if (!resolution.invalidSelector) this._observeCustomTrigger();
  }

  private _unbindCustomTrigger(): void {
    this._customTriggerObserver?.disconnect();
    this._customTriggerObserver = null;
    this._activeAnchorElement = null;
    this._triggerElement?.removeEventListener('click', this._onCustomTrigger);
    if (this._triggerAccessibilityState) restoreTriggerAccessibility(this._triggerAccessibilityState);
    this._triggerAccessibilityState = null;
    this._triggerElement = null;
    this.removeAttribute('custom-trigger-active');
  }

  private _observeCustomTrigger(): void {
    if (typeof MutationObserver !== 'function') return;

    const observerTarget = document.documentElement ?? document.body;
    if (!observerTarget) return;

    this._customTriggerObserver = new MutationObserver(() => {
      if (!this.isConnected || this._triggerElement?.isConnected) return;
      this._bindCustomTrigger();
      if (this.isOpen()) this._bindFloatingListeners();
    });
    this._customTriggerObserver.observe(observerTarget, { childList: true, subtree: true });
  }

  private _warnCustomTriggerBindingFailure(trigger: Context7WidgetTrigger, invalidSelector: boolean): void {
    const warningKey = typeof trigger === 'string' ? trigger : null;
    if (this._customTriggerWarningKey === warningKey) return;
    this._customTriggerWarningKey = warningKey;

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
  }

  private _syncExpandedState(): void {
    const open = this.isOpen();
    this._elements.panel.open = open;
    const expanded = String(open);
    this._elements.launcher.ariaExpanded = expanded;
    if (this._triggerElement) this._triggerElement.ariaExpanded = expanded;
  }

  private _nextMessageId(): string {
    this._messageCounter += 1;
    return `c7m-${this._messageCounter}`;
  }

  private _register(): void {
    installGlobalApi();

    if (this._registeredId === this._config.widgetId) return;
    if (this._registeredId) this._unregister();

    const id = this._config.widgetId;
    const registrations = registryStacks.get(id) ?? [];
    registrations.push(this);
    registryStacks.set(id, registrations);
    registry.set(id, this);
    this._registeredId = id;
  }

  private _unregister(): void {
    if (!this._registeredId) return;
    const registrations = registryStacks.get(this._registeredId);
    const index = registrations?.indexOf(this) ?? -1;
    if (registrations && index >= 0) registrations.splice(index, 1);

    if (!registrations?.length) {
      registryStacks.delete(this._registeredId);
      registry.delete(this._registeredId);
    } else {
      const previous = registrations[registrations.length - 1];
      if (previous) registry.set(this._registeredId, previous);
    }
    this._registeredId = '';
  }

  private _emit<EventName extends Context7WidgetEventName>(
    name: EventName,
    ...args: keyof Context7WidgetEventPayload<EventName> extends never
      ? [detail?: Context7WidgetEventPayload<EventName>]
      : [detail: Context7WidgetEventPayload<EventName>]
  ): void {
    const detail = {
      library: this._config.library,
      widget: this,
      widgetId: this._config.widgetId,
      ...args[0]
    } as unknown as Context7WidgetEventDetailFor<EventName>;

    this.dispatchEvent(
      new CustomEvent<Context7WidgetEventDetailFor<EventName>>(name, {
        bubbles: true,
        composed: true,
        detail
      })
    );
  }
}

export function defineContext7Widget(tagName = 'context7-widget'): void {
  if (typeof customElements === 'undefined') return;
  if (customElements.get(tagName)) return;
  const WidgetElement = tagName === 'context7-widget' ? Context7WidgetElement : class extends Context7WidgetElement {};
  customElements.define(tagName, WidgetElement);
}

function installGlobalApi(): void {
  if (globalApiInstalled || typeof window === 'undefined') return;

  const api: Context7WidgetApi = {
    instances: registry,
    cancel: (widgetId?: string) => resolveWidget(widgetId)?.cancel(),
    close: (widgetId?: string) => resolveWidget(widgetId)?.close(),
    get: resolveWidget,
    getMessages: (widgetId?: string) => resolveWidget(widgetId)?.getMessages() ?? [],
    isBusy: (widgetId?: string) => resolveWidget(widgetId)?.isBusy() ?? false,
    isOpen: (widgetId?: string) => resolveWidget(widgetId)?.isOpen() ?? false,
    open: (widgetId?: string) => resolveWidget(widgetId)?.open(),
    reset: (widgetId?: string) => resolveWidget(widgetId)?.reset(),
    retry: async (widgetId?: string) => await resolveWidget(widgetId)?.retry(),
    send: async (message: string, widgetId?: string) => await resolveWidget(widgetId)?.send(message),
    toggle: (widgetId?: string) => resolveWidget(widgetId)?.toggle()
  };

  window.Context7Widget = api;
  globalApiInstalled = true;
}

function resolveWidget(widgetId?: string): Context7WidgetElement | undefined {
  if (widgetId) return registry.get(widgetId);
  return registry.get('default') ?? registry.values().next().value;
}

function readConfig(
  element: HTMLElement,
  reflectedAttributes: ReadonlySet<string>,
  labels?: Partial<Context7WidgetLabels>
): Context7WidgetConfig {
  const options: Partial<Record<keyof Context7WidgetConfig, unknown>> = { labels };
  for (const [key, name, dataName] of optionAttributes) {
    const value = reflectedAttributes.has(name) ? null : element.getAttribute(name);
    const attribute = value ?? element.getAttribute(dataName);
    if (key === 'suggestions') options.suggestions = parseSuggestions(attribute);
    else if (key === 'headerIcon') options.headerIcon = attribute === 'false' ? false : attribute;
    else if (key === 'initialMessage') options.initialMessage = attribute ?? element.dataset.welcomeMessage;
    else if (typeof context7WidgetDefaults[key] !== 'boolean')
      options[key] = (value || element.getAttribute(dataName))?.trim();
    else if (attribute !== null) options[key] = !['false', '0', 'no'].includes(attribute);
  }
  options.widgetId ||= element.id;
  return resolveContext7WidgetConfig(options);
}

function parseSuggestions(value: string | null): unknown {
  if (!value) return;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function syncStyleProperty(element: HTMLElement, name: string, value: string): void {
  if (value) {
    element.style.setProperty(name, value);
  } else {
    element.style.removeProperty(name);
  }
}

function collectWidgetElements(root: ShadowRoot): WidgetElements {
  return {
    backdrop: requireElement(root, '[data-c7-backdrop]'),
    branding: requireElement(root, '[data-c7-branding]'),
    closeButton: requireElement(root, '[data-c7-close]'),
    context7Attribution: requireElement(root, '[data-c7-context7-attribution]'),
    deSourceLabsAttribution: requireElement(root, '[data-c7-desource-attribution]'),
    enhancedBy: requireElement(root, '[data-c7-enhanced-by]'),
    icon: requireElement(root, '.c7-header-icon'),
    expand: requireElement(root, '.c7-expand'),
    form: requireElement(root, '[data-c7-form]'),
    input: requireElement(root, '[data-c7-input]'),
    launcher: requireElement(root, '[data-c7-launcher]'),
    launcherLabel: requireElement(root, '[data-c7-launcher-label]'),
    messages: requireElement(root, '[data-c7-messages]'),
    panel: requireElement(root, '.c7-panel'),
    poweredBy: requireElement(root, '[data-c7-powered-by]'),
    sendButton: requireElement(root, '[data-c7-send]'),
    title: requireElement(root, '[data-c7-title]')
  };
}

function requireElement<ElementType extends Element>(root: ShadowRoot, selector: string): ElementType {
  const element = root.querySelector<ElementType>(selector);
  if (!element) throw new Error(`Context7 widget template is missing ${selector}.`);
  return element;
}

function adoptSharedWidgetStyles(root: ShadowRoot): boolean {
  if (sharedWidgetStyleSheet === false) return false;
  if (
    typeof CSSStyleSheet === 'undefined' ||
    !('adoptedStyleSheets' in root) ||
    typeof CSSStyleSheet.prototype.replaceSync !== 'function'
  ) {
    return false;
  }

  try {
    if (!sharedWidgetStyleSheet) {
      sharedWidgetStyleSheet = new CSSStyleSheet();
      sharedWidgetStyleSheet.replaceSync(widgetStyles);
    }
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sharedWidgetStyleSheet];
    return true;
  } catch {
    sharedWidgetStyleSheet = false;
    return false;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'context7-widget': Context7WidgetElement;
  }
}
