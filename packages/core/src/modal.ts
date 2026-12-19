import type { Context7WidgetLabels } from './types.js';

interface InertRecord {
  /** Number of active modal containers in this branch. */
  active: number;
  count: number;
  readonly hadAttribute: boolean;
  readonly inert: boolean;
}

interface ScrollLockRecord {
  count: number;
  readonly overflow: string;
  readonly paddingRight: string;
}

const inertRecords = new Map<HTMLElement, InertRecord>();
const scrollLocks = new WeakMap<Document, ScrollLockRecord>();

/**
 * Make everything outside active modal containers non-interactive and lock page scrolling.
 * Calls are reference counted so independently mounted modal widgets compose.
 */
export function acquireContext7Modal(container: HTMLElement): () => void {
  const document = container.ownerDocument;
  const { branches, outside } = collectModalElements(container, document.body);

  for (const element of branches) updateInert(element, 0, 1);
  for (const element of outside) updateInert(element, 1);
  retainScrollLock(document);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    for (const element of outside) updateInert(element, -1);
    for (const element of branches) updateInert(element, 0, -1);
    releaseScrollLock(document);
  };
}

function collectModalElements(container: HTMLElement, body: HTMLElement) {
  const branches: HTMLElement[] = [];
  const outside: HTMLElement[] = [];
  let branch: HTMLElement | null = container;

  while (branch && branch !== body) {
    branches.push(branch);
    const parentElement: HTMLElement | null = branch.parentElement;
    if (!parentElement) break;
    for (const sibling of parentElement.children) {
      if (sibling !== branch && sibling instanceof HTMLElement) outside.push(sibling);
    }
    branch = parentElement;
  }

  return { branches, outside };
}

function updateInert(element: HTMLElement, count: number, active = 0): void {
  let record = inertRecords.get(element);
  if (!record) {
    record = { active: 0, count: 0, hadAttribute: element.hasAttribute('inert'), inert: element.inert };
    inertRecords.set(element, record);
  }

  const wasInerted = record.count > 0 && record.active === 0;
  record.count += count;
  record.active += active;
  const inerted = record.count > 0 && record.active === 0;
  if (wasInerted !== inerted) {
    element.inert = inerted || record.inert;
    element.toggleAttribute('inert', inerted || record.hadAttribute);
  }
  if (!record.count && !record.active) inertRecords.delete(element);
}

function retainScrollLock(document: Document): void {
  const existing = scrollLocks.get(document);
  if (existing) {
    existing.count += 1;
    return;
  }

  const body = document.body;
  const view = document.defaultView;
  const scrollbarWidth = view ? Math.max(0, view.innerWidth - document.documentElement.clientWidth) : 0;
  const computedPadding = view ? Number.parseFloat(view.getComputedStyle(body).paddingRight) || 0 : 0;

  scrollLocks.set(document, {
    count: 1,
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight
  });
  body.style.overflow = 'hidden';
  if (scrollbarWidth > 0) body.style.paddingRight = `${computedPadding + scrollbarWidth}px`;
}

function releaseScrollLock(document: Document): void {
  const record = scrollLocks.get(document);
  if (!record) return;
  record.count -= 1;
  if (record.count > 0) return;

  scrollLocks.delete(document);
  document.body.style.overflow = record.overflow;
  document.body.style.paddingRight = record.paddingRight;
}

const expansions = new WeakMap<HTMLDialogElement, () => void>();

/** Promote the existing panel to the top layer, including inside transformed inline hosts. */
export function toggleContext7Expansion(
  panel: HTMLDialogElement,
  labels: Pick<Context7WidgetLabels, 'expand' | 'restore'>,
  closeOnOutsideClick = true
): void {
  if (restoreContext7Panel(panel) || !panel.open) return;
  const button = panel.querySelector<HTMLButtonElement>('.c7-expand');
  const modal = panel.ariaModal;
  const document = panel.ownerDocument;
  const messages = panel.querySelector<HTMLElement>('.c7-messages');
  const scroll = messages?.scrollTop ?? 0;
  const restore = (event: Event) => {
    event.preventDefault();
    restoreContext7Panel(panel);
  };
  const onClick = (event: MouseEvent) => {
    if (event.target !== panel) return;
    const { left, top, right, bottom } = panel.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) restore(event);
  };
  panel.setAttribute('data-expanded', '');
  panel.ariaModal = 'true';
  if (button) button.ariaLabel = labels.restore;
  // A non-modal open dialog must be closed before showModal().
  if (panel.showModal && panel.isConnected) {
    panel.open = false;
    panel.showModal();
  }
  retainScrollLock(document);
  panel.addEventListener('cancel', restore);
  if (closeOnOutsideClick) panel.addEventListener('click', onClick);
  expansions.set(panel, () => {
    panel.removeEventListener('cancel', restore);
    panel.removeEventListener('click', onClick);
    releaseScrollLock(document);
    const open = panel.open;
    if (open && panel.close) panel.close();
    panel.removeAttribute('data-expanded');
    panel.ariaModal = modal;
    if (button) button.ariaLabel = labels.expand;
    if (open) {
      panel.open = true;
      if (messages && !messages.scrollTop) messages.scrollTop = scroll;
      button?.focus({ preventScroll: true });
    }
  });
  button?.focus({ preventScroll: true });
}

/** Return true if Escape restored an expanded panel and should not also close it. */
export function restoreContext7Panel(panel?: HTMLDialogElement | null): boolean {
  if (!panel) return false;
  const restore = expansions.get(panel);
  if (!restore) return false;
  expansions.delete(panel);
  restore();
  return true;
}
