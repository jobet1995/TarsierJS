// Compiler AST container and transform option types.
import type * as ts from 'typescript';

/** Compiler-facing wrapper around a TypeScript source file. */
export interface CompilerAst {
  readonly fileName: string;
  readonly sourceFile: ts.SourceFile;
}

/** Options shared by the JSX and TypeScript transforms. */
export interface TransformOptions {
  /** JSX import source used when emitting automatic-runtime calls. */
  readonly jsxImportSource?: string;
  /** Emit development-runtime calls (`jsxDEV`). */
  readonly development?: boolean;
}
