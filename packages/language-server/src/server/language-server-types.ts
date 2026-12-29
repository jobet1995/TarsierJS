// Public types for the Tarsier.js language server / editor tooling.
import type { CompilerDiagnostic } from '@tarsier/compiler';

/** An open editor document. */
export interface TextDocument {
  readonly uri: string;
  /** Language id assigned by the editor (for example `"tarsier"` for `.trs` files). */
  readonly languageId: 'tarsier' | 'typescript' | 'typescriptreact' | 'markdown';
  readonly text: string;
}

/** Options for `createLanguageServer`. */
export interface LanguageServerOptions {
  /** Workspace root used to resolve project configuration and tsconfig files. */
  readonly workspaceRoot?: string;
}

/**
 * Editor-tooling facade. The LSP transport layer will wrap this facade and map
 * results to protocol responses; it is intentionally not implemented yet.
 */
export interface LanguageServer {
  /** Returns compiler diagnostics for a `.trs`, `.tsx`, or Markdown document. */
  diagnose(document: TextDocument): readonly CompilerDiagnostic[];
  /** Disposes the server and releases resources. */
  dispose(): void;
}
