// `Presence` primitive placeholder.
// TODO(Phase 6): keep children mounted during leave transitions, apply CSS
// transition classes/attributes through @tarsier/runtime-dom, respect
// `prefers-reduced-motion`, and resolve when transitions finish. No JavaScript
// animation loop by default.
import type { ComponentReturn } from '@tarsier/core';
import type { PresenceProps } from './presence-types.js';

/**
 * Keeps children mounted until their leave transition completes.
 *
 * @throws Error when rendered, until the Phase 6 motion layer is implemented.
 */
export function Presence(props: PresenceProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/motion: Presence is not implemented yet.');
}
