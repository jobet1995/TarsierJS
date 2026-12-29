// Context creation and lookup.
import { createElementDescriptor } from '../internal/elements.js';
import { readContextValue, registerContextProvider } from '../internal/component-context.js';
import { Fragment } from '../jsx-runtime/fragment.js';
import type { Component, TarsierElement } from '../types/component.js';
import type { Context, ContextProviderProps } from './context-types.js';

/**
 * Creates a context with a default value used when no provider is present.
 * The returned context exposes a `Provider` component for supplying values.
 */
export function createContext<T>(defaultValue: T): Context<T> {
  const id = Symbol('tarsier.context');

  const Provider = function ContextProvider(props: ContextProviderProps<T>): TarsierElement {
    return createElementDescriptor(Fragment, { children: props.children });
  };
  registerContextProvider(Provider, id);

  return {
    id,
    defaultValue,
    Provider: Provider as Component<ContextProviderProps<T>>,
  };
}

/** Reads the nearest provided value for `context`, or its default value. */
export function useContext<T>(context: Context<T>): T {
  return readContextValue(context);
}
