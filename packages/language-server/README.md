# @jobet1995/language-server

> Editor-tooling facade for `.trs`, `.trx`, `.trc`, `.tsx`, `.ts`, and Markdown documents in
> Tarsier.js projects.

**Status:** implemented (`0.1.0`, not yet published to npm). The facade is done; an LSP
stdio/JSON-RPC transport and VS Code client are still planned.

## Exports

- `createLanguageServer(options?)` — creates a transport-agnostic editor-tooling facade.

Types: `LanguageServer`, `LanguageServerOptions`, `TextDocument`, `Position`, `Range`,
`CompletionItem`, `DocumentSymbol`, `Location` (plus `CompilerDiagnostic` from
`@jobet1995/compiler` is used in return types).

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

## Behaviour

- **Document lifecycle:** `openDocument`/`open`, `changeDocument`/`change` (accepts either a full
  `TextDocument` or `(uri, text)`), `closeDocument`/`close`, `getDocument`, and `dispose`. Open
  documents cache diagnostics until changed or closed.
- **Diagnostics:** compiler-backed for `.trs` (SFC parsing plus compile diagnostics), `.trx`/`.tsx`/
  `.ts` via TypeScript parse diagnostics, `.trc` as TypeScript, and Markdown. Accepts a
  `TextDocument` or an open document URI.
- **Completions:** `@jobet1995/*` imports, `.trs` `@style`/`@style global` sections, CSS properties,
  JSX tags/components, and JSX attributes. Accepts a document or open URI plus a zero-based
  `Position`.
- **Document symbols:** components, functions, consts, variables, interfaces, types, classes, and
  `@style` sections with ranges and nested children.
- **Go-to-definition:** local declarations, local component/import bindings, and relative module
  specifiers, returning a `Location` or `null`.
- **Transport-agnostic:** no DOM or Node types in the public API. A future LSP transport wraps this
  facade and maps results to protocol responses. The declarative VS Code extension in
  `editors/vscode` currently provides icons and grammars only; wiring an LSP client is planned.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/compiler`
