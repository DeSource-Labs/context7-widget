import { optionAttributes } from './attributes.js';
import { defineContext7Widget, type Context7WidgetElement } from './widget-element.js';

function upstreamSize(value: string | undefined, minimum: number): string | null {
  if (!value) return null;
  const pixels = Number.parseInt(value, 10);
  return Number.isFinite(pixels) ? `${Math.min(1200, Math.max(minimum, pixels))}px` : null;
}

export function mountContext7WidgetFromScript(script: HTMLScriptElement | null): Context7WidgetElement | null {
  if (!script || script.dataset.c7Mounted === 'true') return null;
  const dataset = script.dataset;

  if (!dataset.library) {
    console.warn('[Context7 Widget] Missing data-library attribute.');
    return null;
  }

  defineContext7Widget();

  const widget = document.createElement('context7-widget');

  for (const [, name, dataName] of optionAttributes) {
    let value = script.getAttribute(dataName);
    if (value === null) {
      if (name === 'initial-message') value = dataset.welcomeMessage ?? null;
      else if (name === 'panel-width') value = upstreamSize(dataset.width, 320);
      else if (name === 'panel-height') value = upstreamSize(dataset.height, 400);
    }
    if (value !== null) widget.setAttribute(name, value);
  }

  dataset.c7Mounted = 'true';
  if (widget.getAttribute('position') === 'inline' && script.parentElement && document.body.contains(script)) {
    script.after(widget);
  } else {
    document.body.append(widget);
  }
  return widget;
}

export function findCurrentWidgetScript(): HTMLScriptElement | null {
  const current = document.currentScript;
  if (current instanceof HTMLScriptElement && current.dataset.library !== undefined) {
    return current;
  }

  const candidates = document.querySelectorAll<HTMLScriptElement>('script[data-library]');
  return candidates.item(candidates.length - 1);
}
