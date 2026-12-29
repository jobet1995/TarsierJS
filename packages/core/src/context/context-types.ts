// Public types for Tarsier.js context.
import type { Component, ComponentChildren } from '../types/component.js';

/** Props accepted by `Context.Provider`. */
export interface ContextProviderProps<T> {
  /** Value supplied to consumers beneath this provider. */
  readonly value: T;
  /** Child tree that receives the provided value. */
  readonly children?: ComponentChildren;
}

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
  /** Provider component that supplies `value` to its descendants. */
  readonly Provider: Component<ContextProviderProps<T>>;
}
