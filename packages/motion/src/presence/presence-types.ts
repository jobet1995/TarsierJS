// Public types for the `Presence` transition primitive.
import type { ComponentChildren } from '@tarsierjs/core';

/** Built-in enter/leave transition presets. */
export type TransitionName = 'fade' | 'slide-up' | 'slide-down' | 'scale' | 'none';

/** Props for the `Presence` component. */
export interface PresenceProps {
  /** When false, children are removed after their leave transition completes. */
  readonly when: boolean;
  readonly children?: ComponentChildren;
  /** Preset transition name. Defaults to `"fade"`. */
  readonly transition?: TransitionName;
  /** Transition duration in milliseconds. */
  readonly durationMs?: number;
  /** Skip transitions when the user prefers reduced motion. Defaults to true. */
  readonly respectReducedMotion?: boolean;
}
