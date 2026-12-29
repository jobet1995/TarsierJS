// Devtools inspector placeholder.
// TODO(Phase 3): coordinate component-tree, signal, timeline, and performance
// collection behind a single inspector.

/** Options for `createInspector`. */
export interface InspectorOptions {
  /** Optional application target to inspect. */
  readonly target?: unknown;
}

/** Top-level devtools inspector coordinating the individual panels. */
export interface Inspector {
  /** Whether the inspector is currently collecting data. */
  readonly running: boolean;
  /** Starts collecting framework data. */
  start(): void;
  /** Stops collecting framework data. */
  stop(): void;
}

/**
 * Creates a devtools inspector.
 *
 * @throws Error until the Phase 3 devtools are implemented.
 */
export function createInspector(options?: InspectorOptions): Inspector {
  void options;
  throw new Error('@tarsier/devtools: createInspector() is not implemented yet.');
}
