// Code generation placeholder.
// TODO(Phase 2): print transformed source files with the TypeScript printer and
// emit source maps.
import type * as ts from 'typescript';
import type { TransformOptions } from '../ast/ast-types.js';

/**
 * Prints `sourceFile` as JavaScript source text.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function generateCode(sourceFile: ts.SourceFile, options?: TransformOptions): string {
  void sourceFile;
  void options;
  throw new Error('@tarsier/compiler: generateCode() is not implemented yet.');
}
