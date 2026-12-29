// Platform-neutral hydration types.

/** Description of a server/client markup mismatch. */
export interface HydrationMismatch {
  /** Location of the mismatch in the rendered tree. */
  readonly path: string;
  /** Markup produced on the server. */
  readonly expected: string;
  /** Markup produced on the client. */
  readonly actual: string;
}

/** Options for `hydrate`. */
export interface HydrationOptions {
  /** Continue hydrating after the first mismatch instead of failing fast. */
  readonly recover?: boolean;
  /** Called when the server markup does not match the client render. */
  readonly onMismatch?: (mismatch: HydrationMismatch) => void;
}

/** Handle returned by `hydrate`. */
export interface HydrationHandle {
  /** Disposes hydration state and unmounts the hydrated tree. */
  unmount(): void;
}
