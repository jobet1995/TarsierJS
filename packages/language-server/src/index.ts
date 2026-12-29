// Public entry point for @tarsier/language-server.
//
// Phase 6 priority: implement language-server and editor tooling for `.trs`
// files and Tarsier.js projects. `createLanguageServer()` is a placeholder that
// throws a "not implemented" error.
export { createLanguageServer } from './server/create-language-server.js';
export type * from './types/index.js';
