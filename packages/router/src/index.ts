// Public entry point for @tarsierjs/router.
//
// Client-side routing: route matching, reactive router state, guards, history
// integration, and the <Link> / <RouterView> components.
export { defineRoutes } from './routes/define-routes.js';
export { matchRoute } from './routes/match-route.js';
export { createRouter } from './router/create-router.js';
export { navigate } from './navigation/navigate.js';
export { createHistoryAdapter } from './navigation/history.js';
export { runGuards } from './navigation/guards.js';
export { Link } from './components/link.js';
export { RouterView } from './components/router-view.js';
export { parsePath } from './utilities/parse-path.js';
export { parseQuery, stringifyQuery } from './utilities/query-params.js';
export type * from './types/index.js';
