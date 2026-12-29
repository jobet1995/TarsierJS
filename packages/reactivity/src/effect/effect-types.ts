// Public types for reactive effects.

/** Cleanup function returned by an effect or registered with `onCleanup`. */
export type EffectCleanup = () => void;

/** Function executed by `createEffect`. May return a cleanup callback. */
export type EffectCallback = () => void | EffectCleanup;

/** Optional behaviour for `createEffect`. */
export interface EffectOptions {
  /** Debug label used by developer tools. */
  readonly name?: string;
}
