---
title: Language Server API
---

# `@jobet1995/language-server` API

Editor-tooling facade for `.trs`, `.trx`, `.trc`, `.tsx`, `.ts`, and Markdown documents in
Tarsier.js projects. The facade is transport-agnostic; an LSP stdio/JSON-RPC transport and VS Code
LSP client are still planned.

## Exports

| Export                           | Kind     | Description                                             |
| -------------------------------- | -------- | ------------------------------------------------------- |
| `createLanguageServer(options?)` | function | Creates a document/diagnostics/completion server facade |

## Types

- `LanguageServerOptions` — `{ workspaceRoot?: string }`.
- `TextDocument` — `{ uri: string; languageId: 'tarsier' | 'typescript' | 'typescriptreact' | 'markdown'; text: string }`.
- `Position` — `{ line: number; character: number }` (zero-based, LSP convention).
- `Range` — `{ start: Position; end: Position }`.
- `CompletionItem` — `{ label, kind?, detail?, documentation?, insertText?, sortText? }`.
- `DocumentSymbol` — `{ name, kind, detail?, range, selectionRange, children? }`.
- `Location` — `{ uri, range }`.
- `LanguageServer` — document lifecycle, diagnostics, completions, symbols, definitions, disposal.

## LanguageServer methods

| Method                                                                     | Description                                                                          |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `openDocument(document)` / `open`                                          | Registers an open document and computes/caches its diagnostics                       |
| `changeDocument(uri, text)` / `change(document)`                           | Replaces document text and refreshes diagnostics                                     |
| `closeDocument(uri)` / `close`                                             | Removes the document and cached diagnostics                                          |
| `getDocument(uri)`                                                         | Returns the open `TextDocument`, or `undefined`                                      |
| `diagnose(document)` / `diagnose(uri)`                                     | Returns compiler diagnostics                                                         |
| `getDiagnostics(uri)`                                                      | Returns cached diagnostics for an open document (or `[]`)                            |
| `complete(documentOrUri, position?)` / `getCompletions`                    | Returns completion items at a position                                               |
| `documentSymbols(documentOrUri)` / `getDocumentSymbols`                    | Returns top-level document symbols with ranges and nested children                   |
| `definition(documentOrUri, position)` / `goToDefinition` / `getDefinition` | Resolves a local declaration, component/import binding, or relative module specifier |
| `dispose()`                                                                | Releases server resources                                                            |

## Usage

```ts
import { createLanguageServer } from '@jobet1995/language-server';

const server = createLanguageServer({ workspaceRoot: process.cwd() });

server.openDocument({
  uri: 'file:///app/src/Counter.trs',
  languageId: 'tarsier',
  text: source,
});

const diagnostics = server.getDiagnostics('file:///app/src/Counter.trs');
const completions = server.complete('file:///app/src/Counter.trs', { line: 3, character: 8 });
const symbols = server.documentSymbols('file:///app/src/Counter.trs');
const definition = server.definition('file:///app/src/Counter.trs', { line: 5, character: 12 });
server.closeDocument('file:///app/src/Counter.trs');
server.dispose();
```

## Behavior

- **Diagnostics:** uses `@jobet1995/compiler` for `.trs` SFC parsing and compilation errors (missing
  default export, `@style` placement/indentation, etc.) and TypeScript source diagnostics for
  `.trx`/`.tsx`/`.ts`/`.trc`; Markdown documents currently return no diagnostics. Diagnostics include
  severity, code, message, file name, and optional start/length ranges.
- **Completions:** `@jobet1995/*` import specifiers, `.trs` `@style` / `@style global` sections, CSS
  properties, JSX tags/components, JSX attributes, and fallback completions for document symbols,
  imported bindings, and TypeScript keywords.
- **Document symbols:** components, functions, consts/variables, interfaces, types, classes, and
  `@style` sections with ranges and nested declarations.
- **Go-to-definition:** local declarations, local component/import bindings, and relative module
  specifiers, returning a `Location` or `null`.
- Accepts either a `TextDocument` or the URI of an open document for query methods; input validation
  errors throw descriptive `@jobet1995/language-server` errors. Disposing invalidates further use.
- **Transport-free:** no DOM or Node types in public APIs. The declarative VS Code extension in
  `editors/vscode` currently contributes icons and grammars only; wiring an LSP client remains
  planned.

## See also

- [Ecosystem modules](/advanced/ecosystem)
- [Compiler API](/api/compiler)
- [File types](/guide/file-types)
