// Headless `Tooltip` primitive.
import type { ComponentChildren, ComponentReturn, TarsierElement } from '@tarsierjs/core';
import { Fragment, jsx } from '@tarsierjs/core/jsx-runtime';
import {
  createElementDescriptor,
  isRuntimeElement,
  type ComponentScopeState,
  type RuntimeElement,
} from '@tarsierjs/core/internal';
import type { TooltipProps } from './ui-types.js';
import {
  applyRef,
  chainEvent,
  eventKey,
  getScope,
  registerLifecycleCleanup,
  type UiDocument,
  type UiElement,
  type UiKeyboardEvent,
} from './dom.js';

interface TooltipState {
  readonly id: string;
  open: boolean;
  trigger: UiElement | null;
  tooltip: UiElement | null;
  doc: UiDocument | null;
  escapeListener: ((event: UiKeyboardEvent) => void) | null;
  childRef: unknown;
  readonly triggerRef: (value: unknown) => void;
  readonly tooltipRef: (value: unknown) => void;
}

let tooltipCounter = 0;

function createState(): TooltipState {
  tooltipCounter += 1;
  const state: TooltipState = {
    id: `tarsier-tooltip-${tooltipCounter}`,
    open: false,
    trigger: null,
    tooltip: null,
    doc: null,
    escapeListener: null,
    childRef: undefined,
    triggerRef: (value: unknown): void => {
      if (value === null || value === undefined) {
        state.trigger = null;
        applyRef(state.childRef, value);
        return;
      }
      const element = value as UiElement;
      state.trigger = element;
      state.doc = element.ownerDocument ?? state.doc;
      const existing = element.getAttribute('aria-describedby');
      if (existing === null || existing.length === 0) {
        element.setAttribute('aria-describedby', state.id);
      } else if (!existing.split(/\s+/).includes(state.id)) {
        element.setAttribute('aria-describedby', `${existing} ${state.id}`);
      }
      applyRef(state.childRef, value);
    },
    tooltipRef: (value: unknown): void => {
      if (value === null || value === undefined) {
        state.tooltip = null;
        return;
      }
      const element = value as UiElement;
      state.tooltip = element;
      state.doc = element.ownerDocument ?? state.doc;
      if (state.open) {
        element.removeAttribute('hidden');
        element.setAttribute('data-state', 'open');
      } else {
        element.setAttribute('hidden', '');
        element.setAttribute('data-state', 'closed');
      }
    },
  };
  return state;
}

const states = new WeakMap<ComponentScopeState, TooltipState>();

function detachEscape(state: TooltipState): void {
  if (state.doc !== null && state.escapeListener !== null) {
    try {
      state.doc.removeEventListener('keydown', state.escapeListener);
    } catch {
      // Ignore cleanup failures.
    }
  }
  state.escapeListener = null;
}

function resolveState(): TooltipState {
  const scope = getScope();
  if (scope === null) return createState();
  let state = states.get(scope);
  if (state === undefined) {
    state = createState();
    states.set(scope, state);
  }
  registerLifecycleCleanup(scope, () => {
    detachEscape(state);
  });
  return state;
}

function showTooltip(state: TooltipState): void {
  state.open = true;
  const tooltip = state.tooltip;
  if (tooltip !== null) {
    tooltip.removeAttribute('hidden');
    tooltip.setAttribute('data-state', 'open');
  }
  if (state.escapeListener === null && state.doc !== null) {
    const listener = (event: UiKeyboardEvent): void => {
      if (eventKey(event) !== 'Escape') return;
      event.preventDefault();
      hideTooltip(state);
    };
    state.escapeListener = listener;
    try {
      state.doc.addEventListener('keydown', listener);
    } catch {
      state.escapeListener = null;
    }
  }
}

function hideTooltip(state: TooltipState): void {
  state.open = false;
  const tooltip = state.tooltip;
  if (tooltip !== null) {
    tooltip.setAttribute('hidden', '');
    tooltip.setAttribute('data-state', 'closed');
  }
  detachEscape(state);
}

function describedBy(existing: unknown, id: string): string {
  if (typeof existing !== 'string' || existing.trim().length === 0) return id;
  const tokens = existing.split(/\s+/);
  if (tokens.includes(id)) return existing;
  return `${existing} ${id}`;
}

function normalizeChildren(children: ComponentChildren | undefined): unknown[] {
  const result: unknown[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry);
      return;
    }
    if (value === null || value === undefined || typeof value === 'boolean') return;
    result.push(value);
  };
  visit(children);
  return result;
}

/**
 * Headless, unstyled tooltip primitive.
 *
 * Shows a `role="tooltip"` element on hover/focus of its child trigger, hides
 * on leave/blur/Escape, and wires `aria-describedby` on the trigger to the
 * tooltip id.
 */
export function Tooltip(props: TooltipProps): ComponentReturn {
  const state = resolveState();

  const onShow = (): void => {
    showTooltip(state);
  };
  const onHide = (): void => {
    hideTooltip(state);
  };
  const onKeyDown = (event: UiKeyboardEvent): void => {
    if (eventKey(event) === 'Escape') {
      event.preventDefault();
      hideTooltip(state);
    }
  };
  const onMouseOut = (event: UiKeyboardEvent): void => {
    const related = (event as unknown as { relatedTarget?: unknown }).relatedTarget;
    if (
      related !== null &&
      related !== undefined &&
      state.trigger !== null &&
      state.trigger.contains(related)
    ) {
      return;
    }
    hideTooltip(state);
  };

  const items = normalizeChildren(props.children);
  const single = items.length === 1 ? items[0] : undefined;
  const intrinsic: RuntimeElement | null =
    single !== undefined && isRuntimeElement(single) && typeof single.type === 'string'
      ? single
      : null;

  let trigger: TarsierElement;
  if (intrinsic !== null) {
    state.childRef = intrinsic.props['ref'];
    const sourceProps = intrinsic.props;
    const nextProps: Record<string, unknown> = {
      ...sourceProps,
      ref: state.triggerRef,
      'aria-describedby': describedBy(sourceProps['aria-describedby'], state.id),
      'data-tarsier-tooltip-trigger': '',
      onMouseEnter: chainEvent(sourceProps['onMouseEnter'], onShow),
      onMouseOver: chainEvent(sourceProps['onMouseOver'], onShow),
      onMouseLeave: chainEvent(sourceProps['onMouseLeave'], onHide),
      onMouseOut: chainEvent(sourceProps['onMouseOut'], onMouseOut),
      onFocus: chainEvent(sourceProps['onFocus'], onShow),
      onBlur: chainEvent(sourceProps['onBlur'], onHide),
      onKeyDown: chainEvent(sourceProps['onKeyDown'], onKeyDown),
    };
    trigger = createElementDescriptor(intrinsic.type, nextProps, intrinsic.key);
  } else {
    trigger = jsx('span', {
      'data-tarsier-tooltip-trigger': '',
      'aria-describedby': state.id,
      ref: state.triggerRef,
      onMouseEnter: onShow,
      onMouseOver: onShow,
      onMouseLeave: onHide,
      onMouseOut,
      onFocusIn: onShow,
      onFocusOut: onHide,
      onKeyDown,
      children: props.children,
    });
  }

  const tooltip = jsx('div', {
    role: 'tooltip',
    id: state.id,
    hidden: !state.open,
    'data-state': state.open ? 'open' : 'closed',
    'data-tarsier-tooltip': '',
    ref: state.tooltipRef,
    children: props.content,
  });

  return createElementDescriptor(Fragment, { children: [trigger, tooltip] });
}
