// @vitest-environment node

import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { parseSourceFile } from '../src/index.js';

describe('parser', () => {
  it('parses TSX with the TypeScript compiler API', () => {
    const sourceFile = parseSourceFile('const App = () => <div />;', 'App.tsx');

    expect(sourceFile.fileName).toBe('App.tsx');
    expect(sourceFile.statements).toHaveLength(1);
    expect(sourceFile.languageVariant).toBe(ts.LanguageVariant.JSX);
  });

  it('reports syntactic diagnostics without reimplementing the TypeScript parser', () => {
    const sourceFile = parseSourceFile('const value = ;', 'broken.ts');
    const diagnostics =
      (sourceFile as ts.SourceFile & { parseDiagnostics?: readonly ts.Diagnostic[] })
        .parseDiagnostics ?? [];

    expect(diagnostics.length).toBeGreaterThan(0);
  });

  it('preserves source locations for JSX nodes', () => {
    const text = 'export const App = () => <button type="button">Hi</button>;\n';
    const sourceFile = parseSourceFile(text, 'App.tsx');
    let jsxNode: ts.JsxElement | null = null;

    const visit = (node: ts.Node): void => {
      if (ts.isJsxElement(node)) jsxNode = node;
      ts.forEachChild(node, visit);
    };
    visit(sourceFile);

    expect(jsxNode).not.toBeNull();
    if (jsxNode !== null) {
      const opening = (jsxNode as ts.JsxElement).openingElement;
      expect(opening.getStart(sourceFile)).toBe(text.indexOf('<button'));
      expect(text.slice(opening.getStart(sourceFile), opening.getEnd())).toBe(
        '<button type="button">',
      );
      const location = sourceFile.getLineAndCharacterOfPosition(opening.getStart(sourceFile));
      expect(location.line).toBe(0);
    }
  });
});
