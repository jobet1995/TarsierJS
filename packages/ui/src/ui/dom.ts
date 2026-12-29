// Small DOM helpers shared by the headless UI primitives.
//
// The package is authored without the DOM lib so it stays platform-neutral;
// these structural interfaces describe the browser methods used at runtime
// once refs and events have been provided by @tarsierjs/runtime-dom.
import { onCleanup, onMount } from '@tarsierjs/core';
import { getActiveComponentScope, type ComponentScopeState } from '@tarsierjs/core/internal';

export interface UiKeyboardEvent {
  readonly type?: string;
  readonly key?: string;
  readonly shiftKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly altKey?: boolean;
  readonly target?: unknown;
  readonly currentTarget?: unknown;
  preventDefault(): void;
  stopPropagation(): void;
}

export type UiEventHandler = (event: UiKeyboardEvent) => void;

export interface UiElement {
  readonly id?: string;
  tabIndex?: number;
  readonly disabled?: boolean;
  readonly hidden?: boolean;
  readonly value?: string;
  readonly textContent?: string | null;
  readonly parentElement?: UiElement | null;
  readonly parentNode?: { removeChild?(child: UiElement): unknown } | null;
  readonly ownerDocument?: UiDocument | null;
  readonly classList?: {
    add?(...tokens: string[]): void;
    remove?(...tokens: string[]): void;
    contains?(token: string): boolean;
  };
  querySelector(selector: string): UiElement | null;
  querySelectorAll(selector: string): ArrayLike<UiElement>;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute(name: string): void;
  hasAttribute(name: string): boolean;
  focus(): void;
  click(): void;
  matches(selector: string): boolean;
  closest(selector: string): UiElement | null;
  contains(node: unknown): boolean;
  addEventListener(type: string, listener: (event: UiKeyboardEvent) => void): void;
  removeEventListener(type: string, listener: (event: UiKeyboardEvent) => void): void;
}

export interface UiDocument {
  readonly activeElement?: UiElement | null;
  readonly body?: UiElement | null;
  addEventListener(type: string, listener: (event: UiKeyboardEvent) => void): void;
  removeEventListener(type: string, listener: (event: UiKeyboardEvent) => void): void;
}

export function getScope(): ComponentScopeState | null {
  return getActiveComponentScope();
}

export function registerLifecycleCleanup(
  scope: ComponentScopeState | null,
  cleanup: () => void,
): void {
  if (scope === null) return;
  onMount(() => {
    onCleanup(cleanup);
  });
}

export function eventKey(event: UiKeyboardEvent | undefined): string {
  return event !== undefined && typeof event.key === 'string' ? event.key : '';
}

export function isDisabled(element: UiElement): boolean {
  return (
    element.disabled === true ||
    element.hasAttribute('disabled') ||
    element.getAttribute('aria-disabled') === 'true'
  );
}

export function isHidden(element: UiElement): boolean {
  let current: UiElement | null | undefined = element;
  let guard = 0;
  while (current !== null && current !== undefined && guard < 64) {
    if (
      current.hidden === true ||
      current.hasAttribute('hidden') ||
      current.getAttribute('aria-hidden') === 'true'
    ) {
      return true;
    }
    current = current.parentElement;
    guard += 1;
  }
  return false;
}

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

export function getFocusable(root: UiElement): UiElement[] {
  const nodes = root.querySelectorAll(FOCUSABLE_SELECTOR);
  const result: UiElement[] = [];
  for (let index = 0; index < nodes.length; index += 1) {
    const element = nodes[index];
    if (element === undefined) continue;
    if (isDisabled(element) || isHidden(element)) continue;
    result.push(element);
  }
  return result;
}

export function findClosest(
  target: unknown,
  selector: string,
  boundary: UiElement,
): UiElement | null {
  let current = target as UiElement | null;
  let guard = 0;
  while (current !== null && current !== undefined && typeof current === 'object' && guard < 128) {
    if (typeof current.matches === 'function' && current.matches(selector)) {
      return current;
    }
    if (current === boundary) break;
    current = current.parentElement ?? null;
    guard += 1;
  }
  return null;
}

export function queryElements(root: UiElement, selector: string): UiElement[] {
  const nodes = root.querySelectorAll(selector);
  const result: UiElement[] = [];
  for (let index = 0; index < nodes.length; index += 1) {
    const element = nodes[index];
    if (element !== undefined) result.push(element);
  }
  return result;
}

export function applyRef(target: unknown, value: unknown): void {
  if (typeof target === 'function') {
    try {
      (target as (next: unknown) => void)(value);
    } catch {
      // User ref callbacks must not break primitive behavior.
    }
    return;
  }
  if (typeof target === 'object' && target !== null && 'current' in target) {
    try {
      (target as { current: unknown }).current = value;
    } catch {
      // Ignore read-only ref objects.
    }
  }
}

export function chainEvent(
  existing: unknown,
  handler: (event: UiKeyboardEvent) => void,
): (event: UiKeyboardEvent) => void {
  return (event: UiKeyboardEvent): void => {
    if (Array.isArray(existing)) {
      for (const entry of existing) {
        if (typeof entry === 'function') {
          (entry as (next: UiKeyboardEvent) => void)(event);
        }
      }
    } else if (typeof existing === 'function') {
      (existing as (next: UiKeyboardEvent) => void)(event);
    }
    handler(event);
  };
}

export function setOptionalAttribute(
  element: UiElement,
  name: string,
  value: string | undefined,
): void {
  if (value === undefined || value === null) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value);
  }
}
