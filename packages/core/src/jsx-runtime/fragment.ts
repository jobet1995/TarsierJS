// Fragment marker used by the automatic JSX runtime.
// TODO(Phase 1): integrate this marker with the DOM renderer's fragment mount.

/** Identifies a JSX fragment (`<>...</>`). */
export const Fragment: unique symbol = Symbol.for('tarsier.fragment');
