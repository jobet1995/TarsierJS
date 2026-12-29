// Headless `Dialog` primitive.
import type { ComponentReturn } from '@jobet1995/core';
import { jsx, jsxs } from '@jobet1995/core/jsx-runtime';
import type { ComponentScopeState } from '@jobet1995/core/internal';
import type { DialogProps } from './ui-types.js';
import {
  eventKey,
  getFocusable,
  getScope,
  registerLifecycleCleanup,
  setOptionalAttribute,
  type UiDocument,
  type UiElement,
  type UiKeyboardEvent,
} from './dom.js';

interface DialogState {
  panel: UiElement | null;
  previousActive: UiElement | null;
  doc: UiDocument | null;
  keydownListener: ((event: UiKeyboardEvent) => void) | null;
  onOpenChange: ((open: boolean) => void) | undefined;
  labelledBy: string | undefined;
  describedBy: string | undefined;
  wasOpen: boolean;
  focusPending: boolean;
  readonly ref: (value: unknown) => void;
}

function restoreFocus(state: DialogState): void {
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

function detachDocumentListener(state: DialogState): void {
  if (state.doc !== null && state.keydownListener !== null) {
    try {
      state.doc.removeEventListener('keydown', state.keydownListener);
    } catch {
      // Ignore document listener cleanup failures.
    }
  }
  state.doc = null;
  state.keydownListener = null;
}

const handledEvents = new WeakSet<object>();

function requestClose(state: DialogState, event: UiKeyboardEvent): void {
  const marker = event as object;
  if (handledEvents.has(marker)) return;
  handledEvents.add(marker);
  event.preventDefault();
  event.stopPropagation();
  const onOpenChange = state.onOpenChange;
  if (onOpenChange !== undefined) onOpenChange(false);
}

function trapTabKey(state: DialogState, event: UiKeyboardEvent): void {
  const panel = state.panel;
  if (panel === null) return;
  const focusable = getFocusable(panel);
  if (focusable.length === 0) {
    event.preventDefault();
    panel.focus();
    return;
  }
  const doc = panel.ownerDocument ?? null;
  const active = doc?.activeElement ?? null;
  let index = -1;
  for (let cursor = 0; cursor < focusable.length; cursor += 1) {
    if (focusable[cursor] === active) {
      index = cursor;
      break;
    }
  }
  const direction = event.shiftKey === true ? -1 : 1;
  let nextIndex: number;
  if (index === -1) {
    nextIndex = direction === 1 ? 0 : focusable.length - 1;
  } else {
    nextIndex = (index + direction + focusable.length) % focusable.length;
  }
  const next = focusable[nextIndex];
  if (next !== undefined) {
    event.preventDefault();
    next.focus();
  }
}

function createState(): DialogState {
  const state: DialogState = {
    panel: null,
    previousActive: null,
    doc: null,
    keydownListener: null,
    onOpenChange: undefined,
    labelledBy: undefined,
    describedBy: undefined,
    wasOpen: false,
    focusPending: false,
    ref: (value: unknown): void => {
      if (value === null || value === undefined) {
        const wasOpen = state.panel !== null || state.wasOpen;
        detachDocumentListener(state);
        state.panel = null;
        if (wasOpen) restoreFocus(state);
        return;
      }
      const element = value as UiElement;
      state.panel = element;
      const doc = element.ownerDocument ?? null;
      state.doc = doc;
      if (doc !== null) {
        state.previousActive = doc.activeElement ?? null;
        const listener = (event: UiKeyboardEvent): void => {
          const key = eventKey(event);
          if (key === 'Escape') {
            requestClose(state, event);
            return;
          }
          if (key === 'Tab' && state.panel !== null) {
            const target = event.target;
            const inside = target !== null && target !== undefined && state.panel.contains(target);
            if (!inside) trapTabKey(state, event);
          }
        };
        state.keydownListener = listener;
        try {
          doc.addEventListener('keydown', listener);
        } catch {
          state.keydownListener = null;
        }
      }
      element.setAttribute('role', 'dialog');
      element.setAttribute('aria-modal', 'true');
      element.setAttribute('tabindex', '-1');
      setOptionalAttribute(element, 'aria-labelledby', state.labelledBy);
      setOptionalAttribute(element, 'aria-describedby', state.describedBy);
    },
  };
  return state;
}

const states = new WeakMap<ComponentScopeState, DialogState>();

function resolveState(): DialogState {
  const scope = getScope();
  if (scope === null) return createState();
  let state = states.get(scope);
  if (state === undefined) {
    state = createState();
    states.set(scope, state);
  }
  registerLifecycleCleanup(scope, () => {
    detachDocumentListener(state);
  });
  return state;
}

function handlePanelKeyDown(state: DialogState, event: UiKeyboardEvent): void {
  const key = eventKey(event);
  const panel = state.panel;
  if (panel === null) return;

  if (key === 'Escape') {
    requestClose(state, event);
    return;
  }

  if (key === 'Tab') {
    trapTabKey(state, event);
  }
}

/**
 * Headless, unstyled modal dialog primitive.
 *
 * Renders a `role="dialog"` panel with `aria-modal`, labels/descriptions,
 * focus management (focuses the first focusable descendant or the panel and
 * restores focus when closed), Escape-to-close, and Tab focus trapping.
 */
export function Dialog(props: DialogProps): ComponentReturn {
  const state = resolveState();
  state.onOpenChange = props.onOpenChange;
  state.labelledBy = props.labelledBy;
  state.describedBy = props.describedBy;

  if (!props.open) {
    state.wasOpen = false;
    state.focusPending = false;
    return null;
  }

  if (!state.wasOpen) {
    state.wasOpen = true;
    state.focusPending = true;
  }

  const sentinelRef = (value: unknown): void => {
    if (value === null || value === undefined) return;
    const panel = state.panel;
    if (panel === null) return;

    // Keep ARIA wiring in sync even if the parent re-renders with new ids.
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('tabindex', '-1');
    setOptionalAttribute(panel, 'aria-labelledby', state.labelledBy);
    setOptionalAttribute(panel, 'aria-describedby', state.describedBy);

    if (!state.focusPending) return;
    state.focusPending = false;
    const focusable = getFocusable(panel);
    const first = focusable[0];
    if (first !== undefined) {
      first.focus();
    } else {
      panel.focus();
    }
  };

  const sentinel = jsx('span', {
    hidden: true,
    'aria-hidden': 'true',
    'data-tarsier-dialog-sentinel': '',
    ref: sentinelRef,
  });

  const panelProps: Record<string, unknown> = {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': props.labelledBy,
    'aria-describedby': props.describedBy,
    tabIndex: -1,
    'data-tarsier-dialog': '',
    ref: state.ref,
    onKeyDown: (event: UiKeyboardEvent): void => {
      handlePanelKeyDown(state, event);
    },
    children: [props.children, sentinel],
  };

  return jsxs('div', panelProps);
}
