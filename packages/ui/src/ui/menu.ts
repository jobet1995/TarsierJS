// Headless `Menu` primitive.
import type { ComponentReturn } from '@tarsierjs/core';
import { jsx, jsxs } from '@tarsierjs/core/jsx-runtime';
import type { ComponentScopeState } from '@tarsierjs/core/internal';
import type { MenuProps } from './ui-types.js';
import {
  eventKey,
  findClosest,
  getScope,
  isDisabled,
  isHidden,
  queryElements,
  registerLifecycleCleanup,
  type UiDocument,
  type UiElement,
  type UiKeyboardEvent,
} from './dom.js';

const MENU_ITEM_SELECTOR = '[role^="menuitem"], button, a[href]';

interface MenuState {
  panel: UiElement | null;
  doc: UiDocument | null;
  parent: UiElement | null;
  previousActive: UiElement | null;
  outsideListener: ((event: UiKeyboardEvent) => void) | null;
  onOpenChange: ((open: boolean) => void) | undefined;
  wasOpen: boolean;
  focusPending: boolean;
  dismissed: boolean;
  restoreFocus: boolean;
  activeIndex: number;
  readonly baseId: string;
  readonly ref: (value: unknown) => void;
}

let menuCounter = 0;

function removeOutsideListeners(
  target: {
    removeEventListener?(type: string, listener: (event: UiKeyboardEvent) => void): void;
  } | null,
  listener: (event: UiKeyboardEvent) => void,
): void {
  if (target === null || typeof target.removeEventListener !== 'function') return;
  try {
    target.removeEventListener('mousedown', listener);
    target.removeEventListener('click', listener);
    target.removeEventListener('pointerdown', listener);
  } catch {
    // Ignore document listener cleanup failures.
  }
}

function detachOutsideListener(state: MenuState): void {
  if (state.outsideListener !== null) {
    removeOutsideListeners(state.doc, state.outsideListener);
    removeOutsideListeners(state.parent, state.outsideListener);
  }
  state.outsideListener = null;
}

function restoreMenuFocus(state: MenuState): void {
  if (!state.restoreFocus) return;
  state.restoreFocus = false;
  const previous = state.previousActive;
  state.previousActive = null;
  if (previous !== null && typeof previous.focus === 'function') {
    try {
      previous.focus();
    } catch {
      // Ignore focus restoration failures for detached elements.
    }
  }
}

function createState(): MenuState {
  menuCounter += 1;
  const state: MenuState = {
    panel: null,
    doc: null,
    parent: null,
    previousActive: null,
    outsideListener: null,
    onOpenChange: undefined,
    wasOpen: false,
    focusPending: false,
    dismissed: false,
    restoreFocus: false,
    activeIndex: 0,
    baseId: `tarsier-menu-${menuCounter}`,
    ref: (value: unknown): void => {
      if (value === null || value === undefined) {
        detachOutsideListener(state);
        const oldPanel = state.panel;
        state.panel = null;
        state.parent = null;
        if (oldPanel !== null) {
          const active = state.doc?.activeElement ?? null;
          if (state.restoreFocus) {
            restoreMenuFocus(state);
          } else if (active !== null && oldPanel.contains(active)) {
            restoreMenuFocus(state);
          } else {
            state.previousActive = null;
            state.restoreFocus = false;
          }
        }
        return;
      }
      const element = value as UiElement;
      state.panel = element;
      const doc = element.ownerDocument ?? null;
      state.doc = doc;
      state.parent = element.parentElement ?? null;
      if (doc !== null) {
        state.previousActive = doc.activeElement ?? null;
      }
      element.setAttribute('role', 'menu');
      element.setAttribute('aria-expanded', 'true');
      element.setAttribute('aria-orientation', 'vertical');

      const listener = (event: UiKeyboardEvent): void => {
        if (state.panel === null || state.dismissed) return;
        const target = event.target;
        if (target !== null && target !== undefined && state.panel.contains(target)) {
          return;
        }
        state.dismissed = true;
        state.restoreFocus = false;
        const onOpenChange = state.onOpenChange;
        if (onOpenChange !== undefined) onOpenChange(false);
      };
      state.outsideListener = listener;
      for (const target of [doc, state.parent]) {
        if (target === null) continue;
        try {
          target.addEventListener('mousedown', listener);
          target.addEventListener('click', listener);
          target.addEventListener('pointerdown', listener);
        } catch {
          // Ignore environments without event support.
        }
      }
    },
  };
  return state;
}

const states = new WeakMap<ComponentScopeState, MenuState>();

function resolveState(): MenuState {
  const scope = getScope();
  if (scope === null) return createState();
  let state = states.get(scope);
  if (state === undefined) {
    state = createState();
    states.set(scope, state);
  }
  registerLifecycleCleanup(scope, () => {
    detachOutsideListener(state);
  });
  return state;
}

function enabledItems(panel: UiElement): UiElement[] {
  const items: UiElement[] = [];
  for (const element of queryElements(panel, MENU_ITEM_SELECTOR)) {
    if (isDisabled(element) || isHidden(element)) continue;
    items.push(element);
  }
  return items;
}

function allItems(panel: UiElement): UiElement[] {
  return queryElements(panel, MENU_ITEM_SELECTOR);
}

function syncMenuItems(panel: UiElement, state: MenuState): UiElement[] {
  const all = allItems(panel);
  const enabled: UiElement[] = [];
  for (const item of all) {
    const role = item.getAttribute('role');
    if (role === null || role === 'button' || role === 'link') {
      item.setAttribute('role', 'menuitem');
    }
    if (!isDisabled(item) && !isHidden(item)) enabled.push(item);
  }
  if (enabled.length === 0) {
    state.activeIndex = 0;
    return enabled;
  }
  if (state.activeIndex < 0 || state.activeIndex >= enabled.length) {
    state.activeIndex = 0;
  }
  for (const item of all) {
    try {
      item.tabIndex = -1;
    } catch {
      item.setAttribute('tabindex', '-1');
    }
  }
  const active = enabled[state.activeIndex];
  if (active !== undefined) {
    try {
      active.tabIndex = 0;
    } catch {
      active.setAttribute('tabindex', '0');
    }
    const id = active.getAttribute('id') ?? `${state.baseId}-item-${state.activeIndex}`;
    if (active.getAttribute('id') === null) active.setAttribute('id', id);
    panel.setAttribute('aria-activedescendant', id);
  }
  return enabled;
}

function focusItem(panel: UiElement, state: MenuState, items: UiElement[], index: number): void {
  if (items.length === 0) {
    panel.focus();
    return;
  }
  const normalized = ((index % items.length) + items.length) % items.length;
  state.activeIndex = normalized;
  for (const item of allItems(panel)) {
    try {
      item.tabIndex = -1;
    } catch {
      item.setAttribute('tabindex', '-1');
    }
  }
  const target = items[normalized];
  if (target === undefined) return;
  try {
    target.tabIndex = 0;
  } catch {
    target.setAttribute('tabindex', '0');
  }
  const id = target.getAttribute('id') ?? `${state.baseId}-item-${normalized}`;
  if (target.getAttribute('id') === null) target.setAttribute('id', id);
  panel.setAttribute('aria-activedescendant', id);
  target.focus();
}

function requestMenuClose(
  state: MenuState,
  event: UiKeyboardEvent | undefined,
  restoreFocus: boolean,
): void {
  if (event !== undefined) {
    event.preventDefault();
    event.stopPropagation();
  }
  state.restoreFocus = restoreFocus;
  const onOpenChange = state.onOpenChange;
  if (onOpenChange !== undefined) onOpenChange(false);
}

function handleMenuKeyDown(state: MenuState, event: UiKeyboardEvent): void {
  const panel = state.panel;
  if (panel === null) return;
  const key = eventKey(event);
  if (key === 'Escape') {
    requestMenuClose(state, event, true);
    return;
  }
  const items = enabledItems(panel);
  if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
    event.preventDefault();
    if (items.length === 0) return;
    let current = state.activeIndex;
    const doc = panel.ownerDocument ?? null;
    const active = doc?.activeElement ?? null;
    for (let index = 0; index < items.length; index += 1) {
      if (items[index] === active) {
        current = index;
        break;
      }
    }
    if (key === 'Home') {
      focusItem(panel, state, items, 0);
    } else if (key === 'End') {
      focusItem(panel, state, items, items.length - 1);
    } else if (key === 'ArrowDown') {
      focusItem(panel, state, items, current + 1);
    } else {
      focusItem(panel, state, items, current - 1);
    }
    return;
  }
  if (key === 'Enter' || key === ' ') {
    const itemsNow = enabledItems(panel);
    const target = itemsNow[state.activeIndex];
    if (target !== undefined) {
      event.preventDefault();
      target.click();
    }
    return;
  }
  if (
    key.length === 1 &&
    event.ctrlKey !== true &&
    event.metaKey !== true &&
    event.altKey !== true
  ) {
    const lower = key.toLowerCase();
    const itemsNow = enabledItems(panel);
    if (itemsNow.length === 0) return;
    for (let offset = 1; offset <= itemsNow.length; offset += 1) {
      const index = (state.activeIndex + offset) % itemsNow.length;
      const candidate = itemsNow[index];
      if (candidate === undefined) continue;
      const text = (candidate.textContent ?? '').trim().toLowerCase();
      if (text.startsWith(lower)) {
        event.preventDefault();
        focusItem(panel, state, itemsNow, index);
        return;
      }
    }
  }
}

/**
 * Headless, unstyled menu primitive.
 *
 * Renders `role="menu"` with roving tabindex and arrow/Home/End/typeahead
 * navigation, Enter/Space activation, Escape dismissal, and outside-click
 * dismissal through `onOpenChange(false)`.
 */
export function Menu(props: MenuProps): ComponentReturn {
  const state = resolveState();
  state.onOpenChange = props.onOpenChange;

  if (!props.open) {
    state.wasOpen = false;
    state.focusPending = false;
    state.dismissed = false;
    return null;
  }

  if (!state.wasOpen) {
    state.wasOpen = true;
    state.focusPending = true;
    state.dismissed = false;
    state.restoreFocus = false;
  }

  const sentinelRef = (value: unknown): void => {
    if (value === null || value === undefined) return;
    const panel = state.panel;
    if (panel === null) return;
    panel.setAttribute('role', 'menu');
    panel.setAttribute('aria-expanded', 'true');
    panel.setAttribute('aria-orientation', 'vertical');
    const items = syncMenuItems(panel, state);
    if (state.focusPending) {
      state.focusPending = false;
      const first = items[0];
      if (first !== undefined) {
        first.focus();
      } else {
        panel.focus();
      }
    }
  };

  const sentinel = jsx('span', {
    hidden: true,
    'aria-hidden': 'true',
    'data-tarsier-menu-sentinel': '',
    ref: sentinelRef,
  });

  return jsxs('div', {
    role: 'menu',
    'aria-expanded': 'true',
    'aria-orientation': 'vertical',
    tabIndex: -1,
    'data-tarsier-menu': '',
    ref: state.ref,
    onKeyDown: (event: UiKeyboardEvent): void => {
      handleMenuKeyDown(state, event);
    },
    onClick: (event: UiKeyboardEvent): void => {
      const panel = state.panel;
      if (panel === null) return;
      const item = findClosest(event.target, MENU_ITEM_SELECTOR, panel);
      if (item === null || isDisabled(item)) return;
      requestMenuClose(state, undefined, true);
    },
    children: [props.children, sentinel],
  });
}
