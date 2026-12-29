// Internal helpers around the TypeScript compiler API.
import ts from 'typescript';
import type { TransformOptions } from '../ast/ast-types.js';
import { createReactiveJsxTransformer } from './reactive-jsx.js';

export function scriptKindForFileName(fileName: string): ts.ScriptKind {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.tsx') || lower.endsWith('.trs') || lower.endsWith('.trx')) {
    return ts.ScriptKind.TSX;
  }
  if (lower.endsWith('.jsx')) return ts.ScriptKind.JSX;
  if (lower.endsWith('.js') || lower.endsWith('.mjs') || lower.endsWith('.cjs')) {
    return ts.ScriptKind.JS;
  }
  return ts.ScriptKind.TS;
}

/** Maps Tarsier extensions to TypeScript-recognised names for transpilation. */
export function transpileFileName(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.trs') || lower.endsWith('.trx')) {
    return `${fileName.slice(0, -4)}.tsx`;
  }
  if (lower.endsWith('.trc')) {
    return `${fileName.slice(0, -4)}.ts`;
  }
  return fileName;
}

export function parseSourceText(sourceText: string, fileName: string): ts.SourceFile {
  return ts.createSourceFile(
    fileName,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    scriptKindForFileName(fileName),
  );
}

export function stripSourceMapComment(code: string): string {
  const stripped = code.replace(/\r?\n?\/\/# sourceMappingURL=[^\r\n]*\s*$/, '');
  return stripped.endsWith('\n') ? stripped : `${stripped}\n`;
}

export interface TranspileResult {
  readonly code: string;
  readonly mapText: string | undefined;
}

export function transpileText(
  sourceText: string,
  fileName: string,
  compilerOptions: ts.CompilerOptions,
  transformers?: ts.CustomTransformers,
): TranspileResult {
  const result = ts.transpileModule(sourceText, {
    fileName: transpileFileName(fileName),
    compilerOptions,
    reportDiagnostics: false,
    ...(transformers ? { transformers } : {}),
  });
  return {
    code: stripSourceMapComment(result.outputText),
    mapText: result.sourceMapText,
  };
}

export interface CompileModuleOptions extends TransformOptions {
  readonly sourceMap?: boolean;
  readonly reactive?: boolean;
}

export function compileModuleText(
  sourceText: string,
  fileName: string,
  options?: CompileModuleOptions,
): TranspileResult {
  const development = options?.development ?? false;
  const compilerOptions: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    jsx: development ? ts.JsxEmit.ReactJSXDev : ts.JsxEmit.ReactJSX,
    jsxImportSource: options?.jsxImportSource ?? '@tarsierjs/core',
    sourceMap: options?.sourceMap ?? false,
    removeComments: false,
  };
  const transformers =
    options?.reactive === true ? { before: [createReactiveJsxTransformer()] } : undefined;
  return transpileText(sourceText, fileName, compilerOptions, transformers);
}

export function parseTranspiled(fileName: string, code: string): ts.SourceFile {
  const kind = scriptKindForFileName(fileName);
  return ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.Latest,
    true,
    kind === ts.ScriptKind.TSX ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
}

export function hasDefaultExport(sourceFile: ts.SourceFile): boolean {
  for (const statement of sourceFile.statements) {
    if (ts.isExportAssignment(statement) && !statement.isExportEquals) return true;

    if (
      (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) &&
      statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DefaultKeyword) ===
        true
    ) {
      return true;
    }

    if (ts.isExportDeclaration(statement) && statement.exportClause) {
      if (ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) {
          if (element.name.text === 'default') return true;
        }
      }
    }
  }
  return false;
}
