// Public entry point for @tarsier/server-renderer.
//
// Phase 4 priority: implement server-side rendering and hydration. Every
// runtime export below is a placeholder that throws a "not implemented" error.
// This package must stay free of browser-only DOM APIs.
export { renderToString } from './render-to-string.js';
export { renderToStream } from './render-to-stream.js';
export { escapeHtml } from './escape-html.js';
export { serializeState } from './serialize-state.js';
export { hydrate } from './hydration/hydrate.js';
export type * from './types/index.js';
