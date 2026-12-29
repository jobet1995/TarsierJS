// Fragment marker used by the automatic JSX runtime and renderers.
import type { ComponentChildren, TarsierElement } from '../types/component.js';

/**
 * JSX-compatible type for the fragment marker.
 *
 * At runtime `Fragment` is the `Symbol.for('tarsier.fragment')` sentinel;
 * typing it as a callable component lets `<Fragment>...</Fragment>` pass JSX
 * type-checking alongside `<>...</>`.
 */
export interface FragmentComponent {
  (props: { readonly children?: ComponentChildren }): TarsierElement;
}

/** Identifies a JSX fragment (`<>...</>` or `<Fragment>...</Fragment>`). */
export const Fragment = Symbol.for('tarsier.fragment') as unknown as FragmentComponent;
