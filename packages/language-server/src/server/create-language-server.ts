// Language server placeholder.
// TODO(Phase 6): implement document analysis for `.trs` files (code + @style
// sections), TypeScript integration (reuse @tarsier/compiler diagnostics),
// completions, go-to-definition, and diagnostics mapping. Add an LSP transport
// and a VS Code extension in a separate editor package once the facade is stable.
import type { LanguageServer, LanguageServerOptions } from './language-server-types.js';

/**
 * Creates the Tarsier.js language-server facade.
 *
 * @throws Error until the Phase 6 editor tooling is implemented.
 */
export function createLanguageServer(options?: LanguageServerOptions): LanguageServer {
  void options;
  throw new Error('@tarsier/language-server: createLanguageServer() is not implemented yet.');
}
