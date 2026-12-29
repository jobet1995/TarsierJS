// TypeScript syntax transform placeholder.
// TODO(Phase 2): delegate type erasure to the TypeScript compiler API
// (`ts.transpileModule` or a `ts.TransformerFactory`) before JSX lowering.
import type * as ts from 'typescript';

/**
 * Lowers TypeScript-only syntax in `sourceFile`.
 *
 * @throws Error until the Phase 2 compiler is implemented.
 */
export function transformTypeScript(
  sourceFile: ts.SourceFile,
  options?: ts.CompilerOptions,
): ts.SourceFile {
  void sourceFile;
  void options;
  throw new Error('@tarsier/compiler: transformTypeScript() is not implemented yet.');
}
