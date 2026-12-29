// Internal component scope and context propagation shared with renderers.
import type { Context } from '../context/context-types.js';
import type { AnyComponent } from '../types/component.js';

/** Per-component runtime scope used for context lookup and mount hooks. */
export interface ComponentScopeState {
  contexts: ReadonlyMap<symbol, unknown>;
  readonly mountHooks: (() => void)[];
  mounted: boolean;
}

/** Metadata registered for a context `Provider` component. */
export interface ContextProviderInfo {
  readonly contextId: symbol;
}

const contextProviders = new WeakMap<AnyComponent, ContextProviderInfo>();
let activeScope: ComponentScopeState | null = null;

/** Creates a component scope for a renderer. */
export function createComponentScope(
  contexts: ReadonlyMap<symbol, unknown> = new Map(),
): ComponentScopeState {
  return { contexts, mountHooks: [], mounted: false };
}

/** Runs `fn` with `scope` as the active component scope. */
export function runWithComponentScope<T>(scope: ComponentScopeState, fn: () => T): T {
  const previous = activeScope;
  activeScope = scope;
  try {
    return fn();
  } finally {
    activeScope = previous;
  }
}

/** Returns the currently rendering component scope, if any. */
export function getActiveComponentScope(): ComponentScopeState | null {
  return activeScope;
}

/** Registers a component as a context provider component. */
export function registerContextProvider(provider: AnyComponent, contextId: symbol): void {
  contextProviders.set(provider, { contextId });
}

/** Returns provider metadata when `type` is a context `Provider` component. */
export function getContextProviderInfo(type: unknown): ContextProviderInfo | null {
  if (typeof type !== 'function') return null;
  return contextProviders.get(type as AnyComponent) ?? null;
}

/** Reads a context value from the active component scope or its default. */
export function readContextValue<T>(context: Context<T>): T {
  const scope = activeScope;
  if (scope !== null && scope.contexts.has(context.id)) {
    return scope.contexts.get(context.id) as T;
  }
  return context.defaultValue;
}

/** Registers an `onMount` callback with the active component scope. */
export function registerMountHook(callback: () => void): void {
  const scope = activeScope;
  if (scope === null) {
    throw new Error('@jobet1995/core: onMount() must be called during component rendering.');
  }
  if (scope.mounted) return;
  scope.mountHooks.push(callback);
}
