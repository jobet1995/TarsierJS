// TypeScript compiler API source parser.
import type * as ts from 'typescript';
import { parseSourceText } from '../internal/ts-utils.js';

/**
 * Parses `sourceText` into a TypeScript source file AST using the TypeScript
 * compiler API.
 */
export function parseSourceFile(sourceText: string, fileName = 'module.tsx'): ts.SourceFile {
  return parseSourceText(sourceText, fileName);
}
