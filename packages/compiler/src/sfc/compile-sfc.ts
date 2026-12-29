// Single-file component compiler for `.trs` files.
import ts from 'typescript';
import { createReactiveJsxTransformer } from '../internal/reactive-jsx.js';
import { hasDefaultExport, parseSourceText, transpileText } from '../internal/ts-utils.js';
import { parseSfc } from './parse-sfc.js';
import { scopeCss } from './scope-css.js';
import type { SfcCompileOptions, SfcCompileResult, SfcDescriptor } from './sfc-types.js';

function hashScopeInput(input: string): string {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function resolveScopeId(explicit: string | undefined, fileName: string, source: string): string {
  if (explicit !== undefined) {
    const cleaned = explicit.trim().replace(/[^A-Za-z0-9_-]/g, '');
    if (cleaned.length > 0) return cleaned;
  }
  return `t-${hashScopeInput(`${fileName}\0${source}`)}`;
}

function isIntrinsicTagName(tagName: ts.JsxTagNameExpression): boolean {
  return ts.isIdentifier(tagName) && /^[a-z]/.test(tagName.text);
}

function createScopeTransformer(scopeId: string): ts.TransformerFactory<ts.SourceFile> {
  return (context) => {
    const { factory } = context;
    const visit: ts.Visitor = (node) => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const updated = ts.visitEachChild(node, visit, context) as
          ts.JsxOpeningElement | ts.JsxSelfClosingElement;
        if (!isIntrinsicTagName(updated.tagName)) return updated;

        const hasScopeAttribute = updated.attributes.properties.some(
          (property) =>
            ts.isJsxAttribute(property) &&
            ts.isIdentifier(property.name) &&
            property.name.text === 'data-tarsier-scope',
        );
        if (hasScopeAttribute) return updated;

        const attribute = factory.createJsxAttribute(
          factory.createIdentifier('data-tarsier-scope'),
          factory.createStringLiteral(scopeId),
        );
        const attributes = factory.createJsxAttributes([
          ...updated.attributes.properties,
          attribute,
        ]);

        if (ts.isJsxOpeningElement(updated)) {
          return factory.updateJsxOpeningElement(
            updated,
            updated.tagName,
            updated.typeArguments,
            attributes,
          );
        }
        return factory.updateJsxSelfClosingElement(
          updated,
          updated.tagName,
          updated.typeArguments,
          attributes,
        );
      }
      return ts.visitEachChild(node, visit, context);
    };

    return (sourceFile) => ts.visitNode(sourceFile, visit) as ts.SourceFile;
  };
}

/**
 * Compiles a `.trs` single-file component into an ESM component module and
 * optional CSS.
 */
export function compileSfc(source: string, options?: SfcCompileOptions): SfcCompileResult {
  const fileName = options?.fileName ?? 'Component.trs';
  const descriptor: SfcDescriptor = parseSfc(source, fileName);
  const ast = parseSourceText(descriptor.code, fileName);

  if (!hasDefaultExport(ast)) {
    throw new Error(
      `${fileName}: a .trs component must have a default export (for example "export default function Component() {...}").`,
    );
  }

  const scoped = descriptor.style?.mode === 'scoped';
  const scopeId = scoped ? resolveScopeId(options?.scopeId, fileName, source) : null;
  const beforeTransformers: ts.TransformerFactory<ts.SourceFile>[] = [
    createReactiveJsxTransformer(),
  ];
  if (scopeId !== null) beforeTransformers.push(createScopeTransformer(scopeId));
  const transformers: ts.CustomTransformers = { before: beforeTransformers };

  const compiled = transpileText(
    descriptor.code,
    fileName,
    {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: options?.dev === true ? ts.JsxEmit.ReactJSXDev : ts.JsxEmit.ReactJSX,
      jsxImportSource: options?.jsxImportSource ?? '@tarsierjs/core',
      sourceMap: true,
      removeComments: false,
    },
    transformers,
  );

  let css: string | null = null;
  if (descriptor.style !== null) {
    css =
      descriptor.style.mode === 'global'
        ? descriptor.style.content
        : scopeCss(descriptor.style.content, scopeId ?? '');
  }

  let map: unknown;
  if (compiled.mapText !== undefined) {
    try {
      map = JSON.parse(compiled.mapText) as unknown;
    } catch {
      map = undefined;
    }
  }

  const result: SfcCompileResult = {
    code: compiled.code,
    css,
    descriptor,
  };
  if (map !== undefined) {
    return { ...result, map };
  }
  return result;
}
