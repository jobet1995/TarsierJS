// Signal inspection placeholder.
// TODO(Phase 3): track live signals from @tarsier/reactivity and expose their
// dependency relationships and current values.

/** A snapshot of a single reactive signal. */
export interface SignalSnapshot {
  readonly id: string;
  readonly name?: string;
  readonly value: unknown;
}

/** Read-only view over signals tracked by the runtime. */
export interface SignalInspector {
  /** Captures the current set of signals. */
  snapshot(): readonly SignalSnapshot[];
}

/**
 * Creates a signal inspector.
 *
 * @throws Error until the Phase 3 devtools are implemented.
 */
export function createSignalInspector(): SignalInspector {
  throw new Error('@tarsier/devtools: signal inspection is not implemented yet.');
}
