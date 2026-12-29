// `<Link>` component placeholder.
// TODO(Phase 3): render an anchor that performs client-side navigation without
// a full page reload.
import type { ComponentChildren, ComponentReturn } from '@tarsier/core';

/** Props for the router `<Link>` component. */
export interface LinkProps {
  /** Target location. */
  readonly to: string;
  /** Replace the current history entry instead of pushing a new one. */
  readonly replace?: boolean;
  /** Optional class attribute forwarded to the anchor. */
  readonly class?: string;
  /** Link content. */
  readonly children?: ComponentChildren;
}

/**
 * Declarative navigation link.
 *
 * Returns `ComponentReturn` (the JSX element type or `null`) so this package
 * does not need to import the JSX runtime subpath during its own build.
 *
 * @throws Error when rendered, until the Phase 3 router is implemented.
 */
export function Link(props: LinkProps): ComponentReturn {
  void props;
  throw new Error('@tarsier/router: <Link> is not implemented yet.');
}
