// Public types for Tarsier.js context.

/**
 * Opaque context handle created by `createContext`.
 *
 * @typeParam T - type of the value carried by the context.
 */
export interface Context<T> {
  /** Unique identity used to look up the nearest provider value. */
  readonly id: symbol;
  /** Value returned by `useContext` when no provider is found. */
  readonly defaultValue: T;
}
