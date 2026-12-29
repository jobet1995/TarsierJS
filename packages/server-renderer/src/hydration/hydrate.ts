// Platform-neutral hydration entry point.
import type { AnyComponent } from '@jobet1995/core';
import type { HydrationHandle, HydrationOptions } from './hydration-types.js';

const HYDRATE_HOOK = Symbol.for('tarsier.hydrate');

interface HydrateHook {
  (component: AnyComponent, container: unknown, options?: HydrationOptions): HydrationHandle;
}

function isHydrateHook(value: unknown): value is HydrateHook {
  return typeof value === 'function';
}

/**
 * Hydrates server-rendered markup inside `container` using the client runtime
 * registered by `@jobet1995/runtime-dom`.
 */
export function hydrate(
  component: AnyComponent,
  container: unknown,
  options?: HydrationOptions,
): HydrationHandle {
  const hook = (globalThis as unknown as Record<symbol, unknown>)[HYDRATE_HOOK];
  if (!isHydrateHook(hook)) {
    throw new Error(
      '@jobet1995/server-renderer: hydrate() requires @jobet1995/runtime-dom to be loaded in the client runtime.',
    );
  }
  return hook(component, container, options);
}
