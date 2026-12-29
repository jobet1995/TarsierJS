// @vitest-environment node

import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { analyzeStaticJsx, isDynamicExpression, parseSourceFile } from '../src/index.js';

function firstInitializer(source: string): ts.Expression {
  const file = parseSourceFile(`const value = ${source};`, 'expr.ts');
  const statement = file.statements[0];
  if (statement === undefined || !ts.isVariableStatement(statement)) {
    throw new Error('expected a variable statement');
  }
  const declaration = statement.declarationList.declarations[0];
  if (declaration?.initializer === undefined) throw new Error('expected an initializer');
  return declaration.initializer;
}

describe('optimize', () => {
  it('classifies fully static JSX subtrees', () => {
    const file = parseSourceFile(
      'export const Static = () => <section><h1>Hello</h1><p data-static="yes">World</p></section>;',
      'Static.tsx',
    );

    expect(analyzeStaticJsx(file)).toEqual({ staticNodeCount: 3, dynamicNodeCount: 0 });
  });

  it('marks JSX regions that depend on runtime state as dynamic', () => {
    const file = parseSourceFile(
      [
        'export const Dynamic = (props: { count: number }) => (',
        '  <div>',
        '    {props.count}',
        '    <span title={props.count > 0 ? "positive" : "zero"}>static</span>',
        '    <em>fully static</em>',
        '  </div>',
        ');',
      ].join('\n'),
      'Dynamic.tsx',
    );

    expect(analyzeStaticJsx(file)).toEqual({ staticNodeCount: 1, dynamicNodeCount: 2 });
  });

  it('keeps the analysis conservative for unknown component calls', () => {
    const file = parseSourceFile(
      'export const App = () => <Card title="Hello"><span>static</span></Card>;',
      'App.tsx',
    );

    expect(analyzeStaticJsx(file)).toEqual({ staticNodeCount: 1, dynamicNodeCount: 1 });
  });

  it('classifies expressions conservatively as static or dynamic', () => {
    expect(isDynamicExpression(firstInitializer('"text"'))).toBe(false);
    expect(isDynamicExpression(firstInitializer('42'))).toBe(false);
    expect(isDynamicExpression(firstInitializer('true'))).toBe(false);
    expect(isDynamicExpression(firstInitializer('["a", 1, true]'))).toBe(false);
    expect(isDynamicExpression(firstInitializer('{ id: 1, label: "x" }'))).toBe(false);
    expect(isDynamicExpression(firstInitializer('`static`'))).toBe(false);
    expect(isDynamicExpression(firstInitializer('"a" + "b"'))).toBe(false);

    expect(isDynamicExpression(firstInitializer('count'))).toBe(true);
    expect(isDynamicExpression(firstInitializer('count()'))).toBe(true);
    expect(isDynamicExpression(firstInitializer('props.label'))).toBe(true);
    expect(isDynamicExpression(firstInitializer('`hello ${name}`'))).toBe(true);
    expect(isDynamicExpression(firstInitializer('condition ? "a" : "b"'))).toBe(true);
  });
});
