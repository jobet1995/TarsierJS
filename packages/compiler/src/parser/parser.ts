// Source parser placeholder built on the TypeScript compiler API.
// TODO(Phase 2): create the `ts.SourceFile` with `ts.createSourceFile` (and the
// appropriate ScriptKind) instead of writing a custom parser.
import type * as ts from 'typescript';

/**
 * Parses `sourceText` into a TypeScript source file AST.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function parseSourceFile(sourceText: string, fileName = 'module.tsx'): ts.SourceFile {
  void sourceText;
  void fileName;
  throw new Error('@tarsier/compiler: parseSourceFile() is not implemented yet.');
}
