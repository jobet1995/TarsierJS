// TypeScript-only syntax erasure using the TypeScript compiler API.
import ts from 'typescript';
import { parseTranspiled, transpileText } from '../internal/ts-utils.js';

/**
 * Lowers TypeScript-only syntax in `sourceFile`, preserving JSX for later
 * lowering.
 */
export function transformTypeScript(
  sourceFile: ts.SourceFile,
  options?: ts.CompilerOptions,
): ts.SourceFile {
  const compilerOptions: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    jsx: ts.JsxEmit.Preserve,
    ...options,
  };
  const result = transpileText(sourceFile.getFullText(), sourceFile.fileName, compilerOptions);
  return parseTranspiled(sourceFile.fileName, result.code);
}
