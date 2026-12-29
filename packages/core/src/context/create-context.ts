// Context creation and lookup placeholders.
// TODO(Phase 1): implement context propagation through the component tree.
// `useContext` lives beside `createContext` until a dedicated module is needed.
import type { Context } from './context-types.js';

/**
 * Creates a context with a default value used when no provider is present.
 *
 * @throws Error until context support is implemented.
 */
export function createContext<T>(defaultValue: T): Context<T> {
  void defaultValue;
  throw new Error('@tarsier/core: createContext() is not implemented yet.');
}

/**
 * Reads the nearest provided value for `context`.
 *
 * @throws Error until context support is implemented.
 */
export function useContext<T>(context: Context<T>): T {
  void context;
  throw new Error('@tarsier/core: useContext() is not implemented yet.');
}
