// Internal fine-grained reactive engine shared by all public reactivity APIs.
//
// Design:
// - Signals, memos, and effects form a dependency graph.
// - Memos recompute eagerly when a dependency changes (or when read while
//   dirty) and only propagate to dependents when their value actually changes.
// - Effects are scheduled synchronously outside `batch()` and deferred until
//   the outermost batch flushes.
// - Owners form a disposal tree; every effect, memo, and cleanup is registered
//   beneath the active owner so disposing a root tears down its whole subtree.
import type { EffectCallback, EffectCleanup } from '../effect/effect-types.js';
import type { MemoOptions } from '../memo/create-memo.js';
import type { RootCallback } from '../owner/create-root.js';
import type { Owner } from '../owner/owner-types.js';
import type { Accessor, Setter, Signal, SignalOptions } from '../signal/signal-types.js';

type Equality<T> = (previous: T, next: T) => boolean;

interface ReactiveSource {
  readonly observers: Set<Observer>;
}

interface Observer {
  readonly kind: 'memo' | 'effect';
  readonly deps: Set<ReactiveSource>;
  disposed: boolean;
}

interface SignalNode<T> extends ReactiveSource {
  value: T;
  readonly equals: Equality<T>;
  readonly name: string | undefined;
}

interface MemoNode extends Observer, ReactiveSource {
  readonly kind: 'memo';
  readonly compute: () => unknown;
  readonly equals: Equality<unknown>;
  readonly name: string | undefined;
  value: unknown;
  hasValue: boolean;
  dirty: boolean;
  runOwner: InternalOwner | null;
}

interface EffectNode extends Observer {
  readonly kind: 'effect';
  readonly fn: EffectCallback;
  readonly name: string | undefined;
  runOwner: InternalOwner | null;
  queued: boolean;
  running: boolean;
}

interface InternalOwner extends Owner {
  disposed: boolean;
  readonly cleanups: (() => void)[];
}

let activeOwner: InternalOwner | null = null;
let activeObserver: Observer | null = null;
let batchDepth = 0;
let isFlushing = false;
let effectRunDepth = 0;

const pendingMemos = new Set<MemoNode>();
const pendingEffects = new Set<EffectNode>();

const defaultEquals: Equality<unknown> = (previous, next) => Object.is(previous, next);

function createInternalOwner(): InternalOwner {
  const owner: InternalOwner = {
    disposed: false,
    cleanups: [],
    dispose(): void {
      disposeOwner(owner);
    },
  };
  return owner;
}

function disposeOwner(owner: InternalOwner): void {
  if (owner.disposed) return;
  owner.disposed = true;

  const cleanups = owner.cleanups.splice(0);
  let firstError: unknown;
  let hasError = false;

  // Dispose in reverse registration order so nested resources are torn down
  // before the callbacks that created them.
  for (let index = cleanups.length - 1; index >= 0; index -= 1) {
    const cleanup = cleanups[index];
    if (!cleanup) continue;
    try {
      cleanup();
    } catch (error) {
      if (!hasError) {
        hasError = true;
        firstError = error;
      }
    }
  }

  if (hasError) throw firstError;
}

function registerCleanup(cleanup: () => void): void {
  const owner = activeOwner;
  if (owner === null) {
    throw new Error(
      '@jobet1995/reactivity: onCleanup() must be called inside an active owner or effect.',
    );
  }
  if (owner.disposed) {
    throw new Error('@jobet1995/reactivity: cannot register cleanup on a disposed owner.');
  }
  owner.cleanups.push(cleanup);
}

function track(source: ReactiveSource): void {
  const observer = activeObserver;
  if (observer === null || observer.disposed) return;
  observer.deps.add(source);
  source.observers.add(observer);
}

function detach(observer: Observer): void {
  for (const source of observer.deps) {
    source.observers.delete(observer);
  }
  observer.deps.clear();
}

function markDirty(observer: Observer): void {
  if (observer.disposed) return;
  if (observer.kind === 'memo') {
    const memo = observer as MemoNode;
    if (memo.dirty) return;
    memo.dirty = true;
    pendingMemos.add(memo);
    return;
  }

  const effect = observer as EffectNode;
  if (effect.queued) return;
  effect.queued = true;
  pendingEffects.add(effect);
}

function updateMemoNode(memo: MemoNode): void {
  if (memo.disposed || !memo.dirty) return;
  memo.dirty = false;

  const previousOwner = memo.runOwner;
  memo.runOwner = null;
  if (previousOwner !== null) disposeOwner(previousOwner);

  const runOwner = createInternalOwner();
  memo.runOwner = runOwner;
  detach(memo);

  const previousObserver = activeObserver;
  const previousActiveOwner = activeOwner;
  activeObserver = memo;
  activeOwner = runOwner;

  let nextValue: unknown;
  try {
    nextValue = memo.compute();
  } catch (error) {
    activeObserver = previousObserver;
    activeOwner = previousActiveOwner;
    memo.dirty = true;
    throw error;
  }

  activeObserver = previousObserver;
  activeOwner = previousActiveOwner;

  const hadValue = memo.hasValue;
  const previousValue = memo.value;
  const changed = !hadValue || !memo.equals(previousValue, nextValue);

  if (changed) {
    memo.value = nextValue;
    memo.hasValue = true;
    if (hadValue) {
      for (const observer of [...memo.observers]) {
        markDirty(observer);
      }
    }
  }
}

function runEffectNode(effect: EffectNode): void {
  if (effect.disposed) return;
  if (effect.running) {
    markDirty(effect);
    return;
  }

  effect.running = true;
  effectRunDepth += 1;

  const previousOwner = effect.runOwner;
  effect.runOwner = null;
  if (previousOwner !== null) disposeOwner(previousOwner);

  const runOwner = createInternalOwner();
  effect.runOwner = runOwner;
  detach(effect);

  const previousObserver = activeObserver;
  const previousActiveOwner = activeOwner;
  activeObserver = effect;
  activeOwner = runOwner;

  let thrown: unknown;
  let didThrow = false;

  try {
    const cleanup: EffectCleanup | void = effect.fn();
    if (typeof cleanup === 'function') {
      runOwner.cleanups.push(cleanup);
    }
  } catch (error) {
    didThrow = true;
    thrown = error;
    effect.disposed = true;
    effect.queued = false;
    pendingEffects.delete(effect);
    detach(effect);
    try {
      disposeOwner(runOwner);
    } catch {
      // Preserve the original effect error.
    }
  } finally {
    activeObserver = previousObserver;
    activeOwner = previousActiveOwner;
    effect.running = false;
    effectRunDepth -= 1;
  }

  if (effectRunDepth === 0) {
    try {
      maybeFlush();
    } catch (error) {
      if (!didThrow) {
        didThrow = true;
        thrown = error;
      }
    }
  }

  if (didThrow) throw thrown;
}

function disposeEffectNode(effect: EffectNode): void {
  if (effect.disposed) return;
  effect.disposed = true;
  effect.queued = false;
  pendingEffects.delete(effect);
  detach(effect);

  const runOwner = effect.runOwner;
  effect.runOwner = null;
  if (runOwner !== null) disposeOwner(runOwner);
}

function disposeMemoNode(memo: MemoNode): void {
  if (memo.disposed) return;
  memo.disposed = true;
  memo.dirty = false;
  pendingMemos.delete(memo);
  detach(memo);

  for (const observer of [...memo.observers]) {
    observer.deps.delete(memo);
  }
  memo.observers.clear();

  const runOwner = memo.runOwner;
  memo.runOwner = null;
  if (runOwner !== null) disposeOwner(runOwner);
}

function maybeFlush(): void {
  if (batchDepth > 0 || isFlushing || effectRunDepth > 0) return;
  flush();
}

function flush(): void {
  if (isFlushing) return;
  isFlushing = true;

  let firstError: unknown;
  let hasError = false;

  try {
    while (pendingMemos.size > 0 || pendingEffects.size > 0) {
      if (pendingMemos.size > 0) {
        const memos = [...pendingMemos];
        pendingMemos.clear();
        for (const memo of memos) {
          try {
            updateMemoNode(memo);
          } catch (error) {
            if (!hasError) {
              hasError = true;
              firstError = error;
            }
          }
        }
        continue;
      }

      const effects = [...pendingEffects];
      pendingEffects.clear();
      for (const effect of effects) {
        effect.queued = false;
        if (effect.disposed) continue;
        try {
          runEffectNode(effect);
        } catch (error) {
          if (!hasError) {
            hasError = true;
            firstError = error;
          }
        }
      }
    }
  } finally {
    isFlushing = false;
  }

  if (hasError) throw firstError;
}

export function createSignalInternal<T>(initialValue: T, options?: SignalOptions<T>): Signal<T> {
  const node: SignalNode<T> = {
    value: initialValue,
    equals: options?.equals ?? defaultEquals,
    observers: new Set<Observer>(),
    name: options?.name,
  };

  const get: Accessor<T> = () => {
    track(node);
    return node.value;
  };

  const set: Setter<T> = (value) => {
    const nextValue =
      typeof value === 'function' ? (value as (previous: T) => T)(node.value) : value;

    if (node.equals(node.value, nextValue)) {
      return node.value;
    }

    node.value = nextValue;

    for (const observer of [...node.observers]) {
      markDirty(observer);
    }
    maybeFlush();

    return node.value;
  };

  return [get, set] as const;
}

export function createEffectInternal(
  effect: EffectCallback,
  options?: { readonly name?: string },
): void {
  const node: EffectNode = {
    kind: 'effect',
    fn: effect,
    name: options?.name,
    deps: new Set<ReactiveSource>(),
    disposed: false,
    runOwner: null,
    queued: false,
    running: false,
  };

  const parent = activeOwner;
  if (parent !== null) {
    if (parent.disposed) {
      throw new Error('@jobet1995/reactivity: cannot create an effect under a disposed owner.');
    }
    parent.cleanups.push(() => {
      disposeEffectNode(node);
    });
  }

  runEffectNode(node);
}

export function createMemoInternal<T>(computation: () => T, options?: MemoOptions<T>): Accessor<T> {
  const node: MemoNode = {
    kind: 'memo',
    compute: computation as () => unknown,
    equals: (previous, next) =>
      options?.equals ? options.equals(previous as T, next as T) : defaultEquals(previous, next),
    name: options?.name,
    deps: new Set<ReactiveSource>(),
    observers: new Set<Observer>(),
    disposed: false,
    value: undefined,
    hasValue: false,
    dirty: true,
    runOwner: null,
  };

  const parent = activeOwner;
  if (parent !== null) {
    if (parent.disposed) {
      throw new Error('@jobet1995/reactivity: cannot create a memo under a disposed owner.');
    }
    parent.cleanups.push(() => {
      disposeMemoNode(node);
    });
  }

  updateMemoNode(node);

  return () => {
    if (node.dirty) {
      updateMemoNode(node);
      maybeFlush();
    }
    track(node);
    return node.value as T;
  };
}

export function createRootInternal<T>(fn: RootCallback<T>): T {
  const owner = createInternalOwner();
  const parent = activeOwner;
  if (parent !== null) {
    if (parent.disposed) {
      throw new Error('@jobet1995/reactivity: cannot create a root under a disposed owner.');
    }
    parent.cleanups.push(() => {
      disposeOwner(owner);
    });
  }

  const previous = activeOwner;
  activeOwner = owner;
  try {
    return fn(() => {
      disposeOwner(owner);
    });
  } catch (error) {
    try {
      disposeOwner(owner);
    } catch {
      // Preserve the original callback error.
    }
    throw error;
  } finally {
    activeOwner = previous;
  }
}

export function getOwnerInternal(): Owner | null {
  return activeOwner;
}

export function runWithOwnerInternal<T>(owner: Owner | null, fn: () => T): T {
  const previous = activeOwner;
  activeOwner = owner as InternalOwner | null;
  try {
    return fn();
  } finally {
    activeOwner = previous;
  }
}

export function batchInternal<T>(fn: () => T): T {
  batchDepth += 1;
  try {
    return fn();
  } finally {
    batchDepth -= 1;
    if (batchDepth === 0) maybeFlush();
  }
}

export function untrackInternal<T>(fn: () => T): T {
  const previous = activeObserver;
  activeObserver = null;
  try {
    return fn();
  } finally {
    activeObserver = previous;
  }
}

export function onCleanupInternal(cleanup: () => void): void {
  registerCleanup(cleanup);
}
