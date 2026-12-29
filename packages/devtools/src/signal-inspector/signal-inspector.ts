// Live signal inspection backed by @tarsierjs/reactivity subscriptions.
import { createEffect, createRoot } from '@tarsierjs/reactivity';

/** A snapshot of a single reactive signal. */
export interface SignalSnapshot {
  readonly id: string;
  readonly name?: string;
  readonly value: unknown;
  readonly dependencies?: readonly string[];
  readonly subscriptions?: number;
}

/** A reactive signal accepted by the inspector. */
export type SignalLike<T = unknown> =
  (() => T) | readonly [() => T, ...unknown[]] | { readonly get: () => T } | { readonly value: T };

/** Options for registering a signal with an inspector. */
export interface SignalRegistrationOptions {
  readonly id?: string;
  readonly name?: string;
  readonly dependencies?: readonly string[];
}

/** Handle returned by signal registration. */
export interface SignalHandle {
  readonly id: string;
  readonly name: string | undefined;
  snapshot(): SignalSnapshot;
  update(options: { readonly name?: string; readonly dependencies?: readonly string[] }): void;
  unregister(): void;
  dispose(): void;
}

/** Options for `createSignalInspector`. */
export interface SignalInspectorOptions {
  readonly enabled?: boolean;
  readonly initialSignals?: readonly SignalLike[];
  readonly includeGlobal?: boolean;
}

/** Read-only view over signals tracked by the runtime. */
export interface SignalInspector {
  readonly enabled: boolean;
  /** Captures the current set of signals. */
  snapshot(): readonly SignalSnapshot[];
  /** Registers a signal and returns a lifecycle handle. */
  register<T>(signal: SignalLike<T>, options?: SignalRegistrationOptions | string): SignalHandle;
  /** Alias for `register`. */
  track<T>(signal: SignalLike<T>, options?: SignalRegistrationOptions | string): SignalHandle;
  /** Removes a registered signal. */
  unregister(target: string | SignalHandle): void;
  /** Subscribes to snapshot changes; returns an unsubscribe function. */
  subscribe(listener: (snapshot: readonly SignalSnapshot[]) => void): () => void;
  /** Enables or disables collection. */
  setEnabled(enabled: boolean): void;
  /** Clears all registered signals. */
  clear(): void;
}

interface SignalEntry {
  readonly id: string;
  name: string | undefined;
  dependencies: readonly string[];
  value: unknown;
  hasValue: boolean;
  readonly getter: () => unknown;
  readonly reactive: boolean;
  disposeWatcher: (() => void) | null;
}

function getterFor(signal: SignalLike<unknown>): { getter: () => unknown; reactive: boolean } {
  if (typeof signal === 'function') {
    return { getter: () => signal(), reactive: true };
  }
  if (Array.isArray(signal)) {
    const first: unknown = signal[0];
    if (typeof first === 'function') {
      return { getter: () => (first as () => unknown)(), reactive: true };
    }
    return { getter: () => undefined, reactive: false };
  }
  if (typeof signal === 'object' && signal !== null) {
    const getMethod = (signal as { get?: unknown }).get;
    if (typeof getMethod === 'function') {
      return { getter: () => (getMethod as () => unknown).call(signal), reactive: true };
    }
    if ('value' in signal) {
      const holder = signal as { value: unknown };
      return { getter: () => holder.value, reactive: false };
    }
  }
  return { getter: () => undefined, reactive: false };
}

function readEntry(entry: SignalEntry): unknown {
  try {
    const value = entry.getter();
    entry.value = value;
    entry.hasValue = true;
    return value;
  } catch {
    return entry.value;
  }
}

function snapshotEntry(entry: SignalEntry): SignalSnapshot {
  const value = readEntry(entry);
  const snapshot: {
    id: string;
    name?: string;
    value: unknown;
    dependencies?: readonly string[];
    subscriptions?: number;
  } = {
    id: entry.id,
    ...(entry.name !== undefined ? { name: entry.name } : {}),
    value,
  };
  // Keep the public snapshot shape compatible with `{ id, name?, value }`
  // while still exposing optional metadata for consumers that request it.
  Object.defineProperty(snapshot, 'dependencies', {
    value: [...entry.dependencies],
    enumerable: false,
    configurable: true,
  });
  Object.defineProperty(snapshot, 'subscriptions', {
    value: entry.disposeWatcher !== null ? 1 : 0,
    enumerable: false,
    configurable: true,
  });
  return snapshot;
}

interface SignalStore {
  register<T>(signal: SignalLike<T>, options?: SignalRegistrationOptions | string): SignalHandle;
  unregister(target: string | SignalHandle): void;
  entries(): readonly SignalEntry[];
  get(id: string): SignalEntry | undefined;
  snapshot(): readonly SignalSnapshot[];
  subscribe(listener: (snapshot: readonly SignalSnapshot[]) => void): () => void;
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  clear(): void;
}

function createSignalStore(options: {
  readonly enabled: boolean;
  readonly watch: boolean;
  readonly prefix: string;
}): SignalStore {
  const entriesById = new Map<string, SignalEntry>();
  const listeners = new Set<(snapshot: readonly SignalSnapshot[]) => void>();
  let counter = 0;
  let enabled = options.enabled;
  let lastSnapshot: readonly SignalSnapshot[] = [];

  const currentSnapshot = (): readonly SignalSnapshot[] => {
    if (!enabled) return lastSnapshot;
    lastSnapshot = [...entriesById.values()].map((entry) => snapshotEntry(entry));
    return lastSnapshot;
  };

  const notify = (): void => {
    if (!enabled || listeners.size === 0) return;
    const snapshot = currentSnapshot();
    for (const listener of [...listeners]) {
      try {
        listener(snapshot);
      } catch {
        // Listener errors must not break reactivity updates.
      }
    }
  };

  const stopWatcher = (entry: SignalEntry): void => {
    const dispose = entry.disposeWatcher;
    entry.disposeWatcher = null;
    if (dispose !== null) {
      try {
        dispose();
      } catch {
        // Ignore cleanup errors from already disposed observers.
      }
    }
  };

  const startWatcher = (entry: SignalEntry): void => {
    if (!options.watch || !enabled || entry.disposeWatcher !== null || !entry.reactive) return;
    try {
      readEntry(entry);
      const dispose = createRoot((disposeRoot) => {
        createEffect(() => {
          let next: unknown;
          try {
            next = entry.getter();
          } catch {
            return;
          }
          const changed = !entry.hasValue || !Object.is(entry.value, next);
          entry.value = next;
          entry.hasValue = true;
          if (changed) notify();
        });
        return disposeRoot;
      });
      entry.disposeWatcher = dispose;
    } catch {
      entry.disposeWatcher = null;
    }
  };

  const unregister = (target: string | SignalHandle): void => {
    const id = typeof target === 'string' ? target : target.id;
    const entry = entriesById.get(id);
    if (entry === undefined) return;
    stopWatcher(entry);
    entriesById.delete(id);
    if (!enabled) {
      lastSnapshot = lastSnapshot.filter((item) => item.id !== id);
    }
    notify();
  };

  const store: SignalStore = {
    register<T>(
      signal: SignalLike<T>,
      registrationOptions?: SignalRegistrationOptions | string,
    ): SignalHandle {
      const normalized: SignalRegistrationOptions =
        typeof registrationOptions === 'string'
          ? { name: registrationOptions }
          : (registrationOptions ?? {});
      counter += 1;
      const id =
        normalized.id ??
        (normalized.name !== undefined
          ? `${options.prefix}${normalized.name}`
          : `${options.prefix}${counter}`);
      const safeId = entriesById.has(id) ? `${id}-${counter}` : id;
      const resolved = getterFor(signal as SignalLike<unknown>);
      const entry: SignalEntry = {
        id: safeId,
        name: normalized.name,
        dependencies: normalized.dependencies ? [...normalized.dependencies] : [],
        value: undefined,
        hasValue: false,
        getter: resolved.getter,
        reactive: resolved.reactive,
        disposeWatcher: null,
      };
      entriesById.set(safeId, entry);
      startWatcher(entry);
      notify();

      const handle: SignalHandle = {
        get id(): string {
          return safeId;
        },
        get name(): string | undefined {
          return entriesById.get(safeId)?.name;
        },
        snapshot() {
          const current = entriesById.get(safeId);
          if (current === undefined) {
            return { id: safeId, value: undefined };
          }
          return snapshotEntry(current);
        },
        update(updateOptions) {
          const current = entriesById.get(safeId);
          if (current === undefined) return;
          if (updateOptions.name !== undefined) current.name = updateOptions.name;
          if (updateOptions.dependencies !== undefined) {
            current.dependencies = [...updateOptions.dependencies];
          }
          notify();
        },
        unregister() {
          unregister(safeId);
        },
        dispose() {
          unregister(safeId);
        },
      };
      return handle;
    },
    unregister,
    entries() {
      return [...entriesById.values()];
    },
    get(id) {
      return entriesById.get(id);
    },
    snapshot: currentSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setEnabled(next) {
      if (enabled === next) return;
      if (!next) {
        lastSnapshot = [...entriesById.values()].map((entry) => snapshotEntry(entry));
        enabled = false;
        for (const entry of entriesById.values()) stopWatcher(entry);
      } else {
        enabled = true;
        for (const entry of entriesById.values()) startWatcher(entry);
      }
      notify();
    },
    isEnabled() {
      return enabled;
    },
    clear() {
      for (const entry of entriesById.values()) stopWatcher(entry);
      entriesById.clear();
      lastSnapshot = [];
      notify();
    },
  };
  return store;
}

const globalSignals = createSignalStore({ enabled: true, watch: false, prefix: 'signal-' });

/** Registers a signal in the process-wide registry for devtools inspection. */
export function registerSignal<T>(
  signal: SignalLike<T>,
  options?: SignalRegistrationOptions | string,
): SignalHandle {
  return globalSignals.register(signal, options);
}

/** Alias for `registerSignal`. */
export function trackSignal<T>(
  signal: SignalLike<T>,
  options?: SignalRegistrationOptions | string,
): SignalHandle {
  return globalSignals.register(signal, options);
}

/** Unregisters a signal from the process-wide registry. */
export function unregisterSignal(target: string | SignalHandle): void {
  globalSignals.unregister(target);
}

/** Clears the process-wide signal registry. */
export function clearSignalRegistry(): void {
  globalSignals.clear();
}

/** Returns a snapshot of globally registered signals. */
export function getRegisteredSignals(): readonly SignalSnapshot[] {
  return globalSignals.snapshot();
}

/**
 * Creates a signal inspector. Signals can be passed up-front, registered via
 * `register`/`track`, or registered globally with `registerSignal`.
 */
export function createSignalInspector(
  options?: SignalInspectorOptions | readonly SignalLike[],
): SignalInspector {
  let normalized: SignalInspectorOptions;
  if (Array.isArray(options)) {
    normalized = { initialSignals: options as readonly SignalLike[] };
  } else {
    normalized = (options as SignalInspectorOptions | undefined) ?? {};
  }
  const enabled = normalized.enabled ?? true;
  const includeGlobal = normalized.includeGlobal ?? true;
  const localStore = createSignalStore({
    enabled,
    watch: true,
    prefix: 'signal-',
  });
  const listeners = new Set<(snapshot: readonly SignalSnapshot[]) => void>();

  const combinedSnapshot = (): readonly SignalSnapshot[] => {
    if (!localStore.isEnabled()) return [];
    const local = localStore.snapshot();
    if (!includeGlobal) return local;
    const global = globalSignals.snapshot();
    if (global.length === 0) return local;
    const seen = new Set(local.map((item) => item.id));
    return [...local, ...global.filter((item) => !seen.has(item.id))];
  };

  const notify = (): void => {
    if (listeners.size === 0) return;
    const snapshot = combinedSnapshot();
    for (const listener of [...listeners]) {
      try {
        listener(snapshot);
      } catch {
        // Ignore listener failures.
      }
    }
  };

  localStore.subscribe(() => {
    notify();
  });

  const inspector: SignalInspector = {
    get enabled(): boolean {
      return localStore.isEnabled();
    },
    snapshot: combinedSnapshot,
    register(signal, optionsArg) {
      const handle = localStore.register(signal, optionsArg);
      notify();
      return handle;
    },
    track(signal, optionsArg) {
      return inspector.register(signal, optionsArg);
    },
    unregister(target) {
      localStore.unregister(target);
      if (includeGlobal) globalSignals.unregister(target);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setEnabled(next) {
      localStore.setEnabled(next);
      notify();
    },
    clear() {
      localStore.clear();
      if (includeGlobal) globalSignals.clear();
      notify();
    },
  };

  if (normalized.initialSignals !== undefined) {
    for (const signal of normalized.initialSignals) {
      localStore.register(signal);
    }
  }

  return inspector;
}
