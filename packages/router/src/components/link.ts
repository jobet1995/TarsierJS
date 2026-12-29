// `<Link>` component: renders an anchor and intercepts plain left clicks to
// perform client-side navigation without a full page reload.
import type { ComponentChildren, ComponentReturn } from '@tarsierjs/core';
import { jsx } from '@tarsierjs/core/jsx-runtime';
import { navigateInternal } from '../navigation/navigate.js';
import { getActiveRouter } from '../router/active-router.js';
import { getRouterState } from '../router/router-state.js';
import type { Router } from '../router/router-types.js';
import { joinBase, resolveLocation } from '../utilities/location.js';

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

interface LinkClickEvent {
  readonly defaultPrevented: boolean;
  readonly button?: number;
  readonly metaKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly shiftKey?: boolean;
  readonly altKey?: boolean;
  preventDefault(): void;
}

function resolveHref(router: Router | null, to: string): string {
  if (router === null) return to;
  const state = getRouterState(router);
  if (state === undefined || state.base.length === 0) return to;
  const resolved = resolveLocation(to, state.base);
  return joinBase(resolved.fullPath, state.base);
}

/**
 * Declarative navigation link.
 *
 * Plain left clicks are intercepted and routed through the active router.
 * Modified clicks (Ctrl/Meta/Shift/Alt) and non-primary buttons fall through
 * to the browser's default behaviour.
 */
export function Link(props: LinkProps): ComponentReturn {
  const router = getActiveRouter();

  const handleClick = (event: LinkClickEvent): void => {
    if (event.defaultPrevented) return;
    if (typeof event.button === 'number' && event.button !== 0) return;
    if (event.metaKey === true || event.ctrlKey === true) return;
    if (event.shiftKey === true || event.altKey === true) return;

    const activeRouter = getActiveRouter();
    if (activeRouter === null) return;

    event.preventDefault();
    void navigateInternal(activeRouter, props.to, { replace: props.replace === true });
  };

  const anchorProps: Record<string, unknown> = {
    href: resolveHref(router, props.to),
    onClick: handleClick,
  };
  if (props.class !== undefined) {
    anchorProps['class'] = props.class;
  }
  if (props.children !== undefined) {
    anchorProps['children'] = props.children;
  }

  return jsx('a', anchorProps);
}
