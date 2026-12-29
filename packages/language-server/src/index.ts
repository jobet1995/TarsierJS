// Public entry point for @jobet1995/language-server.
//
// Editor tooling facade for `.trs`, `.trx`, `.trc`, `.tsx`, and Markdown
// documents with diagnostics, completions, symbols, and go-to-definition.
export { createLanguageServer } from './server/create-language-server.js';
export type * from './types/index.js';
