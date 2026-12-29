// Automatic-runtime JSX lowering using the TypeScript compiler API.
import type * as ts from 'typescript';
import type { TransformOptions } from '../ast/ast-types.js';
import { compileModuleText, parseTranspiled } from '../internal/ts-utils.js';

/**
 * Transforms JSX syntax in `sourceFile` into automatic-runtime calls
 * (`jsx`/`jsxs`, or `jsxDEV` in development mode).
 */
export function transformJsx(sourceFile: ts.SourceFile, options?: TransformOptions): ts.SourceFile {
  const result = compileModuleText(sourceFile.getFullText(), sourceFile.fileName, {
    jsxImportSource: options?.jsxImportSource ?? '@jobet1995/core',
    development: options?.development ?? false,
  });
  return parseTranspiled(sourceFile.fileName, result.code);
}
