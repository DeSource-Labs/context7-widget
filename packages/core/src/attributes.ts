import { context7WidgetOptionKeys } from './options.js';

// Keep the script loader, custom element and HTML helpers on the same attribute names.
// The element uses dialog-title to avoid setting the browser's native title tooltip.
export const optionAttributes = context7WidgetOptionKeys
  .filter((key) => key !== 'labels')
  .map((key) => {
    const name = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    return [key, key === 'title' ? 'dialog-title' : name, `data-${name}`] as const;
  });
