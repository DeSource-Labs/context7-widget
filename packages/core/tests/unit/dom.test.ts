import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  assertBrowser,
  cancelRenderFrame,
  captureTriggerAccessibility,
  querySelectorSafely,
  requestRenderFrame,
  resizeContext7Input,
  resolveTarget,
  restoreTriggerAccessibility,
  trapFocus,
  updateAnchorPosition
} from '@src/kit';
import { setDocumentClientSize, setElementRect, setElementSize, setViewportSize } from '@common/tests/unit/dom';

describe('resizeContext7Input', () => {
  it.each([
    { offsetHeight: 43, clientHeight: 41, scrollHeight: 41, expected: 'auto' },
    { offsetHeight: 42, clientHeight: 40, scrollHeight: 60, expected: '62px' },
    { offsetHeight: 44, clientHeight: 40, scrollHeight: 60, expected: '64px' },
    { offsetHeight: 42, clientHeight: 42, scrollHeight: 60, expected: '60px' },
    { offsetHeight: 42, clientHeight: 40, scrollHeight: 83, expected: '84px' }
  ])(
    'sizes a $clientHeight px inner box with $scrollHeight px of content to $expected',
    ({ offsetHeight, clientHeight, scrollHeight, expected }) => {
      const input = document.createElement('textarea');
      input.style.height = '84px';
      Object.defineProperties(input, {
        offsetHeight: { value: offsetHeight },
        clientHeight: { value: clientHeight },
        scrollHeight: { value: scrollHeight }
      });

      resizeContext7Input(input);

      expect(input.style.height).toBe(expected);
    }
  );
});

describe('DOM accessibility helpers', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('traps focus within a shadow-root dialog instead of including its launcher', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const launcher = document.createElement('button');
    const panel = document.createElement('section');
    const first = document.createElement('button');
    const last = document.createElement('a');
    last.href = 'https://context7.com';
    panel.append(first, last);
    root.append(panel, launcher);
    document.body.append(host);

    makeVisible(first, last, launcher);

    first.focus();
    const backwards = new KeyboardEvent('keydown', { cancelable: true, key: 'Tab', shiftKey: true });
    trapFocus(backwards, panel);
    expect(backwards.defaultPrevented).toBe(true);
    expect(root.activeElement).toBe(last);

    const forwards = new KeyboardEvent('keydown', { cancelable: true, key: 'Tab' });
    trapFocus(forwards, panel);
    expect(forwards.defaultPrevented).toBe(true);
    expect(root.activeElement).toBe(first);
  });

  it('supports a shadow root as the focus-trap container and ignores empty containers', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const panel = document.createElement('section');
    const first = document.createElement('button');
    const last = document.createElement('button');
    panel.append(first, last);
    root.append(panel);
    document.body.append(host);
    makeVisible(first, last);

    last.focus();
    const forwards = new KeyboardEvent('keydown', { cancelable: true, key: 'Tab' });
    trapFocus(forwards, root);

    expect(forwards.defaultPrevented).toBe(true);
    expect(root.activeElement).toBe(first);

    const empty = document.createElement('div');
    const untouched = new KeyboardEvent('keydown', { cancelable: true, key: 'Tab' });
    trapFocus(untouched, empty);
    expect(untouched.defaultPrevented).toBe(false);
  });

  it('preserves and restores an external trigger accessibility contract', () => {
    const trigger = document.createElement('button');
    trigger.setAttribute('aria-expanded', 'mixed');
    trigger.setAttribute('aria-haspopup', 'menu');
    const state = captureTriggerAccessibility(trigger);

    trigger.setAttribute('aria-controls', 'widget-panel');
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-haspopup', 'dialog');
    restoreTriggerAccessibility(state);

    expect(trigger.hasAttribute('aria-controls')).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('mixed');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
  });

  it('warns and returns null for an invalid custom-trigger selector', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(querySelectorSafely('[')).toBeNull();
    expect(warn).toHaveBeenCalledWith('[Context7 Widget] Invalid custom trigger selector: [');
  });

  it('updates anchored panel CSS variables from visual viewport geometry', () => {
    const { anchor, panel, root } = createAnchorPositionElements();
    vi.stubGlobal(
      'visualViewport',
      Object.assign(new EventTarget(), {
        height: 400,
        offsetLeft: 50,
        offsetTop: 100,
        width: 600
      })
    );
    setElementRect(anchor, { bottom: 460, height: 40, left: 450, right: 550, top: 420, width: 100 });

    updateAnchorPosition('anchor', anchor, panel, root.style);

    expect(root.style.getPropertyValue('--c7-anchor-left')).toBe('150px');
    expect(root.style.getPropertyValue('--c7-anchor-max-height')).toBe('296px');
    expect(root.style.getPropertyValue('--c7-anchor-max-width')).toBe('576px');
    expect(root.style.getPropertyValue('--c7-anchor-top')).toBe('112px');
    expect(root.style.getPropertyValue('--c7-anchor-origin')).toBe('bottom right');
    expect(root.style.getPropertyValue('--c7-anchor-translate-y')).toBe('8px');
  });

  it('falls back to document dimensions for zero viewport dimensions', () => {
    const { anchor, panel, root } = createAnchorPositionElements();
    setViewportSize(0, 0);
    setDocumentClientSize(900, 700);
    vi.stubGlobal(
      'visualViewport',
      Object.assign(new EventTarget(), {
        height: 0,
        offsetLeft: 0,
        offsetTop: 0,
        width: 0
      })
    );
    setElementRect(anchor, { bottom: 640, height: 56, left: 700, right: 840, top: 584, width: 140 });

    updateAnchorPosition('anchor', anchor, panel, root.style);

    expect(root.style.getPropertyValue('--c7-anchor-top')).toBe('272px');
    expect(root.style.getPropertyValue('--c7-anchor-max-height')).toBe('560px');
    expect(root.style.getPropertyValue('--c7-anchor-max-width')).toBe('876px');
  });

  it('does not update anchor variables for non-anchor positions', () => {
    const { anchor, panel, root } = createAnchorPositionElements();
    root.style.setProperty('--c7-anchor-top', 'stale');

    updateAnchorPosition('bottom-right', anchor, panel, root.style);

    expect(root.style.getPropertyValue('--c7-anchor-top')).toBe('stale');
  });

  it('requires complete anchor inputs and uses element/window fallbacks', () => {
    const { anchor, panel, root } = createAnchorPositionElements();
    setElementSize(panel, 0, 0);
    setElementRect(anchor, { bottom: 80, height: 40, left: 40, right: 100, top: 40, width: 60 });
    vi.stubGlobal('visualViewport', undefined);
    setViewportSize(640, 480);

    updateAnchorPosition('anchor', null, panel, root.style);
    updateAnchorPosition('anchor', anchor, null, root.style);
    updateAnchorPosition('anchor', anchor, panel);
    expect(root.style.getPropertyValue('--c7-anchor-top')).toBe('');

    updateAnchorPosition('anchor', anchor, panel, root.style);
    expect(root.style.getPropertyValue('--c7-anchor-max-width')).toBe('616px');
    expect(root.style.getPropertyValue('--c7-anchor-translate-y')).toBe('-8px');
  });

  it('uses native animation frames and resolves direct custom-trigger elements without warnings', () => {
    const callback = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 42)
    );
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const trigger = document.createElement('button');
    document.body.append(trigger);

    expect(requestRenderFrame(callback)).toBe(42);
    cancelRenderFrame(42);
    expect(cancel).toHaveBeenCalledWith(42);
    expect(querySelectorSafely('button')).toBe(trigger);
    expect(resolveTarget('button')).toBe(trigger);
  });

  it('uses timer fallbacks when animation-frame APIs are unavailable', () => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.stubGlobal('cancelAnimationFrame', undefined);
    const cancelledCallback = vi.fn();
    const completedCallback = vi.fn();
    const clearTimeout = vi.spyOn(window, 'clearTimeout');

    const cancelledFrame = requestRenderFrame(cancelledCallback);
    cancelRenderFrame(cancelledFrame);
    vi.advanceTimersByTime(16);

    expect(clearTimeout).toHaveBeenCalledWith(cancelledFrame);
    expect(cancelledCallback).not.toHaveBeenCalled();

    requestRenderFrame(completedCallback);
    vi.advanceTimersByTime(16);
    expect(completedCallback).toHaveBeenCalledOnce();
    expect(completedCallback).toHaveBeenCalledWith(expect.any(Number));

    clearTimeout.mockClear();
    cancelRenderFrame(null);
    expect(clearTimeout).not.toHaveBeenCalled();
  });

  it('resolves direct targets and reports use without a browser document', () => {
    const target = document.createDocumentFragment();
    expect(resolveTarget(target)).toBe(target);

    const browserDocument = document;
    vi.stubGlobal('document', undefined);
    expect(assertBrowser).toThrow('Context7 widget helpers require a browser document.');
    vi.stubGlobal('document', browserDocument);
  });
});

function makeVisible(...elements: HTMLElement[]): void {
  for (const element of elements) {
    Object.defineProperty(element, 'offsetParent', {
      configurable: true,
      value: element.parentElement
    });
  }
}

function createAnchorPositionElements(): {
  anchor: HTMLElement;
  panel: HTMLElement;
  root: HTMLElement;
} {
  const root = document.createElement('div');
  const anchor = document.createElement('button');
  const panel = document.createElement('section');
  document.body.append(root, anchor, panel);
  setElementSize(panel, 400, 300);
  return { anchor, panel, root };
}
