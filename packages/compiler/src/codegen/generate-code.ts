// Code generation through the TypeScript compiler pipeline.
import type * as ts from 'typescript';
import type { TransformOptions } from '../ast/ast-types.js';
import { compileModuleText } from '../internal/ts-utils.js';

/**
 * Prints `sourceFile` as valid ESM JavaScript with an inline source map,
 * lowering TypeScript and JSX syntax with the automatic runtime when needed.
 */
export function generateCode(sourceFile: ts.SourceFile, options?: TransformOptions): string {
  const result = compileModuleText(sourceFile.getFullText(), sourceFile.fileName, {
    jsxImportSource: options?.jsxImportSource ?? '@tarsierjs/core',
    development: options?.development ?? false,
    sourceMap: true,
  });
  if (result.mapText === undefined) return result.code;
  const encoded = Buffer.from(result.mapText, 'utf8').toString('base64');
  return `${result.code.trimEnd()}\n//# sourceMappingURL=data:application/json;base64,${encoded}\n`;
}
