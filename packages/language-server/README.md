# @tarsier/language-server

> Language-server and editor-tooling foundation for `.trs` single-file components and Tarsier.js
> projects.

**Status:** scaffolding only (Phase 6 priority). `createLanguageServer()` is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `server/` — `createLanguageServer` and `LanguageServer`, `LanguageServerOptions`, `TextDocument`
  types

```ts
import { createLanguageServer } from '@tarsier/language-server';

// Planned usage — currently throws "not implemented".
const server = createLanguageServer({ workspaceRoot: process.cwd() });
const diagnostics = server.diagnose({
  uri: 'file:///app/src/Counter.trs',
  languageId: 'tarsier',
  text: '...',
});
```

## Existing behaviour

| Export                 | Kind     | Current state        |
| ---------------------- | -------- | -------------------- |
| `createLanguageServer` | function | Placeholder (throws) |

## Design notes

- The facade is intentionally transport-agnostic: an LSP transport layer (JSON-RPC over stdio) will
  wrap `LanguageServer` once the analysis features exist.
- `.trs` documents are split into TypeScript + JSX code and an optional `@style` section; diagnostics
  will reuse `@tarsier/compiler` (including its `CompilerDiagnostic` type) instead of reimplementing
  TypeScript checking.
- A VS Code extension (syntax highlighting, language configuration, LSP client) will live in a
  separate editor package, not in this runtime package.
- Platform-neutral: no `DOM` or Node types in the package project.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/compiler` (type-only dependency for `CompilerDiagnostic` today; diagnostics pipeline
  later)
