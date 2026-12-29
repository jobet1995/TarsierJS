// Reactive store placeholder.
// TODO(Phase 5): back state with @tarsier/reactivity signals, merge partial
// updates immutably, notify subscribers, and keep per-request stores isolated
// during server rendering. Plan devtools hooks for named stores.
import type { Store, StoreOptions } from './store-types.js';

/**
 * Creates a named reactive store.
 *
 * @throws Error until the Phase 5 store layer is implemented.
 */
export function createStore<TState extends object>(options: StoreOptions<TState>): Store<TState> {
  void options;
  throw new Error('@tarsier/store: createStore() is not implemented yet.');
}
