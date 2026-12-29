// Public types for the Tarsier.js language server / editor tooling.
import type { CompilerDiagnostic } from '@tarsierjs/compiler';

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

/** Zero-based position in a document, matching the LSP convention. */
export interface Position {
  readonly line: number;
  readonly character: number;
}

/** Range in a document. */
export interface Range {
  readonly start: Position;
  readonly end: Position;
}

/** A completion entry returned by the language-server facade. */
export interface CompletionItem {
  readonly label: string;
  readonly kind?:
    | 'module'
    | 'section'
    | 'tag'
    | 'component'
    | 'attribute'
    | 'property'
    | 'keyword'
    | 'snippet'
    | 'symbol'
    | 'text';
  readonly detail?: string;
  readonly documentation?: string;
  readonly insertText?: string;
  readonly sortText?: string;
}

/** A top-level symbol in a document. */
export interface DocumentSymbol {
  readonly name: string;
  readonly kind:
    | 'component'
    | 'function'
    | 'const'
    | 'variable'
    | 'interface'
    | 'type'
    | 'class'
    | 'style'
    | 'namespace';
  readonly detail?: string;
  readonly range: Range;
  readonly selectionRange: Range;
  readonly children?: readonly DocumentSymbol[];
}

/** A location returned by go-to-definition. */
export interface Location {
  readonly uri: string;
  readonly range: Range;
}

/**
 * Editor-tooling facade. The LSP transport layer will wrap this facade and map
 * results to protocol responses.
 */
export interface LanguageServer {
  /** Registers a newly opened document and computes its diagnostics. */
  openDocument(document: TextDocument): void;
  /** Updates an open document by URI and replaces its text. */
  changeDocument(uri: string, text: string): void;
  /** Updates an open document from a full document snapshot. */
  changeDocument(document: TextDocument): void;
  /** Removes a closed document and its cached diagnostics. */
  closeDocument(uri: string): void;
  /** Alias for `openDocument`. */
  open(document: TextDocument): void;
  /** Alias for `changeDocument`. */
  change(uri: string, text: string): void;
  /** Alias for `changeDocument`. */
  change(document: TextDocument): void;
  /** Alias for `closeDocument`. */
  close(uri: string): void;
  /** Returns the currently open document for `uri`, when present. */
  getDocument(uri: string): TextDocument | undefined;
  /** Returns compiler diagnostics for a `.trs`, `.tsx`, `.trx`, `.trc`, or Markdown document. */
  diagnose(document: TextDocument): readonly CompilerDiagnostic[];
  /** Returns cached diagnostics for an open document. */
  diagnose(uri: string): readonly CompilerDiagnostic[];
  /** Returns diagnostics computed for an open document, or an empty list. */
  getDiagnostics(uri: string): readonly CompilerDiagnostic[];
  /** Returns completions at a position in a document. */
  complete(document: TextDocument, position?: Position): readonly CompletionItem[];
  /** Returns completions at a position in an open document. */
  complete(uri: string, position?: Position): readonly CompletionItem[];
  /** Alias for `complete`. */
  getCompletions(document: TextDocument, position?: Position): readonly CompletionItem[];
  /** Alias for `complete`. */
  getCompletions(uri: string, position?: Position): readonly CompletionItem[];
  /** Returns top-level document symbols for a document. */
  documentSymbols(document: TextDocument): readonly DocumentSymbol[];
  /** Returns top-level document symbols for an open document. */
  documentSymbols(uri: string): readonly DocumentSymbol[];
  /** Alias for `documentSymbols`. */
  getDocumentSymbols(document: TextDocument): readonly DocumentSymbol[];
  /** Alias for `documentSymbols`. */
  getDocumentSymbols(uri: string): readonly DocumentSymbol[];
  /** Resolves the definition of a symbol or local import at a position. */
  definition(document: TextDocument, position: Position): Location | null;
  /** Resolves the definition in an open document. */
  definition(uri: string, position: Position): Location | null;
  /** Alias for `definition`. */
  goToDefinition(document: TextDocument, position: Position): Location | null;
  /** Alias for `definition`. */
  goToDefinition(uri: string, position: Position): Location | null;
  /** Alias for `definition`. */
  getDefinition(document: TextDocument, position: Position): Location | null;
  /** Alias for `definition`. */
  getDefinition(uri: string, position: Position): Location | null;
  /** Disposes the server and releases resources. */
  dispose(): void;
}
