// History adapter placeholder.
// TODO(Phase 3): wrap the browser history API behind this platform-neutral
// adapter and support memory history for tests and SSR.

/** Options for `createHistoryAdapter`. */
export interface HistoryOptions {
  /** Base path prepended to every location. */
  readonly base?: string;
}

/** Minimal history adapter the router will use once implemented. */
export interface HistoryAdapter {
  readonly location: string;
  push(to: string): void;
  replace(to: string): void;
  back(): void;
  listen(listener: (location: string) => void): () => void;
}

/**
 * Creates a history adapter for the current platform.
 *
 * @throws Error until the Phase 3 router is implemented.
 */
export function createHistoryAdapter(options?: HistoryOptions): HistoryAdapter {
  void options;
  throw new Error('@tarsier/router: history integration is not implemented yet.');
}
