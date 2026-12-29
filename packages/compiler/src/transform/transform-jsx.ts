// JSX transform placeholder.
// TODO(Phase 2): lower JSX nodes using the TypeScript compiler API's factory
// primitives and the automatic JSX runtime imports.
import type * as ts from 'typescript';
import type { TransformOptions } from '../ast/ast-types.js';

/**
 * Transforms JSX syntax in `sourceFile` into automatic-runtime calls.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function transformJsx(sourceFile: ts.SourceFile, options?: TransformOptions): ts.SourceFile {
  void sourceFile;
  void options;
  throw new Error('@tarsier/compiler: transformJsx() is not implemented yet.');
}
