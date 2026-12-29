// Hydration entry point placeholder.
// TODO(Phase 4): attach the client runtime to server-rendered markup through a
// platform-neutral target interface, reporting mismatches via `HydrationOptions`.
import type { AnyComponent } from '@tarsier/core';
import type { HydrationHandle, HydrationOptions } from './hydration-types.js';

/**
 * Hydrates server-rendered markup inside `container`.
 *
 * `container` is typed as `unknown` so this package stays platform-neutral; a
 * platform adapter is expected to validate it.
 *
 * @throws Error until Phase 4 is implemented.
 */
export function hydrate(
  component: AnyComponent,
  container: unknown,
  options?: HydrationOptions,
): HydrationHandle {
  void component;
  void container;
  void options;
  throw new Error('@tarsier/server-renderer: hydrate() is not implemented yet.');
}
