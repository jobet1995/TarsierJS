// CSS-driven `Presence` primitive.
//
// Keeps children mounted while a leave transition is in progress, applies
// preset classes/attributes, respects `prefers-reduced-motion`, and removes
// children once the leave duration elapses. Timers and media-query
// subscriptions are torn down with the component instance.
import type { ComponentChildren, ComponentReturn, TarsierElement } from '@tarsierjs/core';
import { onCleanup, onMount } from '@tarsierjs/core';
import {
  createElementDescriptor,
  getActiveComponentScope,
  isRuntimeElement,
  type ComponentScopeState,
  type RuntimeElement,
} from '@tarsierjs/core/internal';
import { jsx } from '@tarsierjs/core/jsx-runtime';
import type { PresenceProps, TransitionName } from './presence-types.js';

const DEFAULT_DURATION_MS = 300;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

interface PresenceElement {
  readonly parentNode: { removeChild(child: PresenceElement): unknown } | null;
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  readonly classList?: {
    add?(...tokens: string[]): void;
    remove?(...tokens: string[]): void;
  };
}

interface TimerHost {
  setTimeout(handler: () => void, timeout?: number): unknown;
  clearTimeout(handle: unknown): void;
}

interface MediaQueryListLike {
  readonly matches: boolean;
  addEventListener?(type: string, listener: () => void): void;
  removeEventListener?(type: string, listener: () => void): void;
}

interface MatchMediaHost {
  matchMedia?: (query: string) => MediaQueryListLike;
}

type PresencePhase = 'exited' | 'enter' | 'entered' | 'leave';

interface PresenceState {
  phase: PresencePhase;
  generation: number;
  everShown: boolean;
  when: boolean;
  timer: unknown;
  timerKind: 'enter' | 'leave' | null;
  element: PresenceElement | null;
  reducedMotion: boolean;
  mediaChecked: boolean;
  media: MediaQueryListLike | null;
  mediaListener: (() => void) | null;
  readonly ref: (value: unknown) => void;
}

const timers = globalThis as unknown as TimerHost;

function createState(): PresenceState {
  const state: PresenceState = {
    phase: 'exited',
    generation: 0,
    everShown: false,
    when: false,
    timer: null,
    timerKind: null,
    element: null,
    reducedMotion: false,
    mediaChecked: false,
    media: null,
    mediaListener: null,
    ref: (value: unknown): void => {
      if (value === null || value === undefined) {
        state.element = null;
      } else {
        state.element = value as PresenceElement;
      }
    },
  };
  return state;
}

const states = new WeakMap<ComponentScopeState, PresenceState>();

function clearTimer(state: PresenceState): void {
  if (state.timer !== null) {
    try {
      timers.clearTimeout(state.timer);
    } catch {
      // Ignore timer cleanup failures.
    }
  }
  state.timer = null;
  state.timerKind = null;
}

function disposeState(state: PresenceState): void {
  clearTimer(state);
  if (
    state.media !== null &&
    state.mediaListener !== null &&
    typeof state.media.removeEventListener === 'function'
  ) {
    try {
      state.media.removeEventListener('change', state.mediaListener);
    } catch {
      // Ignore listener cleanup failures.
    }
  }
  state.mediaListener = null;
  state.media = null;
}

function ensureReducedMotion(state: PresenceState): void {
  if (state.mediaChecked) return;
  state.mediaChecked = true;
  const host = globalThis as unknown as MatchMediaHost & { window?: MatchMediaHost };
  const matchMedia =
    typeof host.matchMedia === 'function'
      ? host.matchMedia.bind(host)
      : typeof host.window?.matchMedia === 'function'
        ? host.window.matchMedia.bind(host.window)
        : null;
  if (matchMedia === null) return;
  try {
    const media = matchMedia(REDUCED_MOTION_QUERY);
    if (media === null || media === undefined) return;
    state.media = media;
    state.reducedMotion = Boolean(media.matches);
    if (typeof media.addEventListener === 'function') {
      const listener = (): void => {
        state.reducedMotion = Boolean(media.matches);
      };
      state.mediaListener = listener;
      media.addEventListener('change', listener);
    }
  } catch {
    // Media queries may be unavailable in non-browser hosts.
  }
}

function resolveState(): PresenceState {
  const scope = getActiveComponentScope();
  if (scope === null) return createState();
  let state = states.get(scope);
  if (state === undefined) {
    state = createState();
    states.set(scope, state);
  }
  onMount(() => {
    onCleanup(() => {
      disposeState(state);
    });
  });
  return state;
}

function flattenChildren(children: ComponentChildren | undefined): unknown[] {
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

function classText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value
      .map((entry) => classText(entry))
      .filter((entry) => entry.length > 0)
      .join(' ');
  }
  if (typeof value === 'object' && value !== null) {
    const parts: string[] = [];
    for (const [name, enabled] of Object.entries(value as Record<string, unknown>)) {
      if (enabled) parts.push(name);
    }
    return parts.join(' ');
  }
  return '';
}

function mergeClass(existing: unknown, addition: string): string {
  const current = classText(existing).trim();
  return current.length === 0 ? addition : `${current} ${addition}`;
}

function mergeStyle(existing: unknown, durationMs: number, instant: boolean): unknown {
  if (instant) return existing;
  const duration = `${durationMs}ms`;
  if (typeof existing === 'string') {
    const trimmed = existing.trim().replace(/;+\s*$/, '');
    const extra = `transition-duration: ${duration}; animation-duration: ${duration}; --tarsier-presence-duration: ${duration}`;
    return trimmed.length === 0 ? extra : `${trimmed}; ${extra}`;
  }
  if (typeof existing === 'object' && existing !== null && !Array.isArray(existing)) {
    return {
      ...(existing as Record<string, unknown>),
      transitionDuration: duration,
      animationDuration: duration,
      '--tarsier-presence-duration': duration,
    };
  }
  return `transition-duration: ${duration}; animation-duration: ${duration}; --tarsier-presence-duration: ${duration}`;
}

function stateLabel(phase: PresencePhase): string {
  if (phase === 'enter') return 'entering';
  if (phase === 'leave') return 'leaving';
  return phase;
}

function applyRef(ref: unknown, value: unknown): void {
  if (typeof ref === 'function') {
    try {
      (ref as (next: unknown) => void)(value);
    } catch {
      // User ref callbacks should not break presence cleanup.
    }
    return;
  }
  if (typeof ref === 'object' && ref !== null && 'current' in ref) {
    try {
      (ref as { current: unknown }).current = value;
    } catch {
      // Ignore read-only ref objects.
    }
  }
}

function updateElementEntered(element: PresenceElement): void {
  const classList = element.classList;
  if (
    classList !== undefined &&
    typeof classList.remove === 'function' &&
    typeof classList.add === 'function'
  ) {
    classList.remove('tarsier-presence-enter');
    classList.add('tarsier-presence-entered');
  } else {
    const existing = element.getAttribute('class') ?? '';
    const next = existing
      .split(/\s+/)
      .filter((token) => token.length > 0 && token !== 'tarsier-presence-enter');
    if (!next.includes('tarsier-presence-entered')) next.push('tarsier-presence-entered');
    element.setAttribute('class', next.join(' '));
  }
  element.setAttribute('data-state', 'entered');
  element.setAttribute('data-phase', 'entered');
}

function buildOutput(
  state: PresenceState,
  children: ComponentChildren | undefined,
  transition: TransitionName,
  durationMs: number,
  instant: boolean,
  phase: PresencePhase,
): TarsierElement {
  const classes = ['tarsier-presence'];
  if (!instant && transition !== 'none') {
    classes.push(`tarsier-presence-${transition}`);
    if (phase === 'enter') classes.push('tarsier-presence-enter');
    else if (phase === 'entered') classes.push('tarsier-presence-entered');
    else if (phase === 'leave') classes.push('tarsier-presence-leave');
  }
  const classString = classes.join(' ');
  const stateValue = stateLabel(phase);

  const items = flattenChildren(children);
  const single = items.length === 1 ? items[0] : undefined;
  const intrinsic: RuntimeElement | null =
    single !== undefined && isRuntimeElement(single) && typeof single.type === 'string'
      ? single
      : null;

  if (intrinsic !== null) {
    const originalProps = intrinsic.props;
    const nextProps: Record<string, unknown> = { ...originalProps };
    nextProps['class'] = mergeClass(originalProps['class'], classString);
    nextProps['style'] = mergeStyle(originalProps['style'], durationMs, instant);
    nextProps['data-tarsier-presence'] = '';
    nextProps['data-transition'] = transition;
    nextProps['data-state'] = stateValue;
    nextProps['data-phase'] = phase;
    nextProps['ref'] = (value: unknown): void => {
      state.ref(value);
      if (value !== null && value !== undefined) {
        const element = value as PresenceElement;
        element.setAttribute('data-transition', transition);
        element.setAttribute('data-state', stateValue);
        element.setAttribute('data-phase', phase);
      }
      applyRef(originalProps['ref'], value);
    };
    const key = `${String(intrinsic.key ?? 'presence')}:${state.generation}`;
    return createElementDescriptor(intrinsic.type, nextProps, key);
  }

  const wrapperProps: Record<string, unknown> = {
    class: classString,
    style: mergeStyle(undefined, durationMs, instant),
    'data-tarsier-presence': '',
    'data-transition': transition,
    'data-state': stateValue,
    'data-phase': phase,
    ref: state.ref,
    children,
  };
  return jsx('div', wrapperProps, `tarsier-presence-${state.generation}`);
}

function effectiveDuration(durationMs: number | undefined): number {
  if (durationMs === undefined) return DEFAULT_DURATION_MS;
  if (typeof durationMs !== 'number' || !Number.isFinite(durationMs) || durationMs < 0) {
    return DEFAULT_DURATION_MS;
  }
  return durationMs;
}

/**
 * Keeps children mounted until their leave transition completes.
 *
 * When `when` is true children render immediately with enter classes; when it
 * becomes false the current children receive leave classes for `durationMs`
 * (default 300ms) and are removed afterwards. `transition="none"` and
 * `prefers-reduced-motion: reduce` remove children immediately without
 * transitions.
 */
export function Presence(props: PresenceProps): ComponentReturn {
  const state = resolveState();
  ensureReducedMotion(state);

  const transition: TransitionName = props.transition ?? 'fade';
  const durationMs = effectiveDuration(props.durationMs);
  const respectReducedMotion = props.respectReducedMotion !== false;
  const reducedMotion = respectReducedMotion && state.reducedMotion;
  const instant = transition === 'none' || reducedMotion || durationMs <= 0;

  if (props.when) {
    if (state.phase === 'exited' || state.phase === 'leave') {
      if (state.phase === 'leave') {
        clearTimer(state);
      } else if (state.everShown) {
        state.generation += 1;
      }
      state.everShown = true;
      state.when = true;
      clearTimer(state);
      if (instant) {
        state.phase = 'entered';
      } else {
        state.phase = 'enter';
        state.timerKind = 'enter';
        state.timer = timers.setTimeout(() => {
          state.timer = null;
          state.timerKind = null;
          if (state.phase !== 'enter') return;
          state.phase = 'entered';
          if (state.element !== null) updateElementEntered(state.element);
        }, durationMs);
      }
    } else if (state.phase === 'enter' && instant) {
      clearTimer(state);
      state.phase = 'entered';
    }
    return buildOutput(state, props.children, transition, durationMs, instant, state.phase);
  }

  if (state.phase === 'enter' || state.phase === 'entered') {
    clearTimer(state);
    state.when = false;
    if (instant) {
      state.phase = 'exited';
      return null;
    }
    state.phase = 'leave';
    state.timerKind = 'leave';
    state.timer = timers.setTimeout(() => {
      state.timer = null;
      state.timerKind = null;
      if (state.phase !== 'leave') return;
      const element = state.element;
      state.element = null;
      state.phase = 'exited';
      state.when = false;
      if (element !== null && element.parentNode !== null) {
        try {
          element.parentNode.removeChild(element);
        } catch {
          // The node may already have been removed by the renderer.
        }
      }
    }, durationMs);
    return buildOutput(state, props.children, transition, durationMs, false, 'leave');
  }

  if (state.phase === 'leave') {
    state.when = false;
    if (!instant) {
      return buildOutput(state, props.children, transition, durationMs, false, 'leave');
    }
    clearTimer(state);
    state.phase = 'exited';
    const element = state.element;
    state.element = null;
    if (element !== null && element.parentNode !== null) {
      try {
        element.parentNode.removeChild(element);
      } catch {
        // The node may already have been removed by the renderer.
      }
    }
    return null;
  }

  state.when = false;
  return null;
}
