// Devtools bridge placeholder.
// TODO(Phase 3): connect the runtime to a devtools front-end (extension or
// browser panel) and serialise inspection messages safely.

/** Bridge between the runtime and devtools front-ends. */
export interface DevtoolsBridge {
  readonly connected: boolean;
  connect(): void;
  disconnect(): void;
}

/**
 * Creates a devtools bridge.
 *
 * @throws Error until the Phase 3 devtools are implemented.
 */
export function createDevtoolsBridge(): DevtoolsBridge {
  throw new Error('@tarsier/devtools: the devtools bridge is not implemented yet.');
}
