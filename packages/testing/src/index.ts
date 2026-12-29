// Public entry point for @tarsier/testing.
//
// Phase 3 priority: implement component and application testing helpers.
// Every runtime export below is a placeholder that throws a "not implemented"
// error.
export { render } from './render.js';
export type { RenderOptions, RenderResult } from './render.js';
export { cleanup } from './cleanup.js';
export { screen } from './screen.js';
export type { Screen } from './screen.js';
export { click, fireEvent } from './events.js';
export type { FireEventOptions } from './events.js';
export type { TarsierMatchers } from './matchers.js';
