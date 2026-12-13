import { optionAttributes } from './attributes.js';
import { defineContext7Widget, type Context7WidgetElement } from './widget-element.js';

function upstreamSize(value: string | undefined, minimum: number): string | null {
  const pixels = Number.parseInt(value ?? '', 10);
  return Number.isFinite(pixels) ? `${Math.min(1200, Math.max(minimum, pixels))}px` : null;
}

export function mountContext7WidgetFromScript(script: HTMLScriptElement | null): Context7WidgetElement | null {
  if (!script || script.dataset.c7Mounted === 'true') return null;
  const { library } = script.dataset;

  if (!library) {
    console.warn('[Context7 Widget] Missing data-library attribute.');
    return null;
  }

  defineContext7Widget();

  const widget = document.createElement('context7-widget');

  for (const [, name, dataName] of optionAttributes) {
    let value = script.getAttribute(dataName);
    if (value === null) {
      if (name === 'initial-message') value = script.getAttribute('data-welcome-message');
      if (name === 'panel-width') value = upstreamSize(script.dataset.width, 320);
      if (name === 'panel-height') value = upstreamSize(script.dataset.height, 400);
    }
    if (value !== null) widget.setAttribute(name, value);
  }

  script.dataset.c7Mounted = 'true';
  document.body.append(widget);
  return widget;
}

export function findCurrentWidgetScript(): HTMLScriptElement | null {
  const current = document.currentScript;
  if (current instanceof HTMLScriptElement && current.dataset.library !== undefined) {
    return current;
  }

  const candidates = document.querySelectorAll<HTMLScriptElement>('script[data-library]');
  return candidates[candidates.length - 1] ?? null;
}
