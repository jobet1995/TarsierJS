// Public types for named reactive stores.

/** Options for `createStore`. */
export interface StoreOptions<TState extends object> {
  /** Unique store name used in diagnostics and devtools. */
  readonly name: string;
  /** Starting state for the store. */
  readonly initialState: TState;
}

/** Named reactive store backed by Tarsier.js signals. */
export interface Store<TState extends object> {
  readonly name: string;
  /** Reactive read of the current state. */
  state(): TState;
  /** Merges a partial update into the state. */
  setState(patch: Partial<TState>): void;
  /** Restores the initial state. */
  reset(): void;
  /** Subscribes to state changes; returns an unsubscribe function. */
  subscribe(listener: (state: TState) => void): () => void;
}
