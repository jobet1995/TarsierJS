// `<RouterView>` component: renders the component for the current route match.
import type { ComponentReturn } from '@tarsierjs/core';
import { jsx } from '@tarsierjs/core/jsx-runtime';
import { getActiveRouter } from '../router/active-router.js';

/**
 * Renders the component for the currently matched route.
 *
 * Reading `router.current()` inside this component subscribes the runtime
 * render effect to the router's signal, so the view re-renders automatically
 * when navigation changes the current match.
 */
export function RouterView(): ComponentReturn {
  const router = getActiveRouter();
  if (router === null) return null;

  const match = router.current();
  if (match === null) return null;

  const component = match.route.component;
  if (component === undefined) return null;

  return jsx(component, {
    ...match.params,
    params: match.params,
    query: match.query,
    path: match.path,
    route: match.route,
  });
}
