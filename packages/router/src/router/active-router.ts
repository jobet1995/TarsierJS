// Tracks the most recently created active router for <Link> and <RouterView>.
import type { Router } from './router-types.js';

const activeRouters: Router[] = [];

export function setActiveRouter(router: Router): void {
  removeActiveRouter(router);
  activeRouters.push(router);
}

export function removeActiveRouter(router: Router): void {
  const index = activeRouters.lastIndexOf(router);
  if (index !== -1) activeRouters.splice(index, 1);
}

export function getActiveRouter(): Router | null {
  return activeRouters[activeRouters.length - 1] ?? null;
}
