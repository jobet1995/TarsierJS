// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createLanguageServer } from '../src/index.js';
import type { Position, TextDocument } from '../src/index.js';

function positionOf(text: string, needle: string, occurrence = 0): Position {
  let index = -1;
  let from = 0;
  for (let count = 0; count <= occurrence; count += 1) {
    index = text.indexOf(needle, from);
    from = index + 1;
  }
  if (index < 0) throw new Error(`Could not find "${needle}"`);
  const before = text.slice(0, index);
  const lines = before.split('\n');
  return { line: lines.length - 1, character: lines[lines.length - 1]?.length ?? 0 };
}

function doc(uri: string, languageId: TextDocument['languageId'], text: string): TextDocument {
  return { uri, languageId, text };
}

describe('language server', () => {
  it('returns compiler diagnostics for .trs documents', () => {
    const server = createLanguageServer({ workspaceRoot: '/tmp/app' });
    const valid = [
      "import { createSignal } from '@jobet1995/reactivity';",
      '',
      'export default function Counter() {',
      '  const [count, setCount] = createSignal(0);',
      '  return <button onClick={() => setCount((value) => value + 1)}>{count()}</button>;',
      '}',
      '',
      '@style',
      '.counter { color: red; }',
    ].join('\n');

    expect(server.diagnose(doc('file:///tmp/app/Counter.trs', 'tarsier', valid))).toEqual([]);

    const malformed = doc(
      'file:///tmp/app/Bad.trs',
      'tarsier',
      'export default function Bad() { return <div />; }\n  @style\n.a { color: red; }',
    );
    const errors = server.diagnose(malformed);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]?.severity).toBe('error');
    expect(errors[0]?.message).toMatch(/column 0/i);
    expect(errors[0]?.fileName).toBe(malformed.uri);

    const noDefault = doc(
      'file:///tmp/app/NoDefault.trs',
      'tarsier',
      'export function Missing() { return <div />; }',
    );
    const missing = server.diagnose(noDefault);
    expect(missing.some((item) => /default export/i.test(item.message))).toBe(true);
    expect(missing.some((item) => item.code === 'TARSIER_DEFAULT_EXPORT')).toBe(true);

    const syntaxError = server.diagnose(
      doc(
        'file:///tmp/app/Syntax.trs',
        'tarsier',
        'export default function Broken() { return <div>; }',
      ),
    );
    expect(syntaxError.some((item) => item.code.startsWith('TS'))).toBe(true);
  });

  it('maps TypeScript/.tsx diagnostics through @jobet1995/compiler', () => {
    const server = createLanguageServer();
    const brokenTs = doc('file:///tmp/app/broken.ts', 'typescript', 'const value = ;\n');
    const tsDiagnostics = server.diagnose(brokenTs);
    expect(tsDiagnostics.length).toBeGreaterThan(0);
    expect(tsDiagnostics[0]?.severity).toBe('error');
    expect(tsDiagnostics[0]?.code).toMatch(/^TS/);
    expect(typeof tsDiagnostics[0]?.start).toBe('number');

    const validTsx = doc(
      'file:///tmp/app/App.tsx',
      'typescriptreact',
      'export function App() { return <main>Hello</main>; }\n',
    );
    expect(server.diagnose(validTsx)).toEqual([]);

    const brokenTrx = doc(
      'file:///tmp/app/app.trx',
      'typescript',
      'export function App() { return <main>Hello</main>; }\n',
    );
    expect(server.diagnose(brokenTrx)).toEqual([]);

    const brokenTrc = doc(
      'file:///tmp/app/tarsier.config.trc',
      'typescript',
      'export default { app: { entry: "src/main.trx" } };\n',
    );
    expect(server.diagnose(brokenTrc)).toEqual([]);

    expect(server.diagnose(doc('file:///tmp/app/readme.md', 'markdown', '# Hello\n'))).toEqual([]);
  });

  it('tracks document lifecycle and caches diagnostics', () => {
    const server = createLanguageServer({ workspaceRoot: '/tmp/app' });
    const uri = 'file:///tmp/app/Counter.trs';
    const initial = doc(uri, 'tarsier', 'export default function Counter() { return <div />; }');

    server.openDocument(initial);
    expect(server.getDocument(uri)).toEqual(initial);
    expect(server.getDiagnostics(uri)).toEqual([]);

    server.changeDocument(uri, 'export default function Counter() { return <div>; }');
    expect(server.getDocument(uri)?.text).toContain('<div>;');
    expect(server.getDiagnostics(uri).length).toBeGreaterThan(0);

    server.changeDocument({
      uri,
      languageId: 'tarsier',
      text: 'export default function Counter() { return <div />; }',
    });
    expect(server.getDiagnostics(uri)).toEqual([]);

    server.closeDocument(uri);
    expect(server.getDocument(uri)).toBeUndefined();
    expect(server.getDiagnostics(uri)).toEqual([]);
  });

  it('provides completions for @jobet1995/* imports and .trs blocks', () => {
    const server = createLanguageServer();
    const importDoc = doc(
      'file:///tmp/app/Counter.trs',
      'tarsier',
      "import { createSignal } from '@jobet1995/'\n",
    );
    const importPosition = { line: 0, character: importDoc.text.length - 2 };
    const imports = server.complete(importDoc, importPosition);
    const importLabels = imports.map((item) => item.label);
    expect(importLabels).toContain('@jobet1995/reactivity');
    expect(importLabels).toContain('@jobet1995/core');
    expect(imports.every((item) => item.label.startsWith('@jobet1995/'))).toBe(true);

    const partialImport = doc(
      'file:///tmp/app/Partial.trs',
      'tarsier',
      "import { core } from '@jobet1995/c'\n",
    );
    const partial = server.complete(partialImport, {
      line: 0,
      character: partialImport.text.length - 2,
    });
    expect(partial.some((item) => item.label === '@jobet1995/core')).toBe(true);
    expect(partial.some((item) => item.label === '@jobet1995/compiler')).toBe(true);

    const sectionDoc = doc(
      'file:///tmp/app/Sections.trs',
      'tarsier',
      'export default function Page() { return <div />; }\n@',
    );
    const sections = server.complete(sectionDoc, { line: 1, character: 1 });
    expect(sections.map((item) => item.label)).toContain('@style');
    expect(sections.map((item) => item.label)).toContain('@style global');

    const styleDoc = doc(
      'file:///tmp/app/Styled.trs',
      'tarsier',
      'export default function Styled() { return <div />; }\n\n@style\n.',
    );
    const styleCompletions = server.complete(styleDoc, { line: 3, character: 1 });
    expect(styleCompletions.map((item) => item.label)).toContain('color');
    expect(styleCompletions.every((item) => item.kind === 'property')).toBe(true);

    const jsxDoc = doc(
      'file:///tmp/app/View.tsx',
      'typescriptreact',
      'export function View() {\n  const Card = () => <div />;\n  return <\n}\n',
    );
    const tagCompletions = server.complete(jsxDoc, { line: 2, character: 10 });
    const tagLabels = tagCompletions.map((item) => item.label);
    expect(tagLabels).toContain('div');
    expect(tagLabels).toContain('Card');

    const attributeDoc = doc(
      'file:///tmp/app/Button.tsx',
      'typescriptreact',
      'export function Button() {\n  return <button cl\n}\n',
    );
    const attributeCompletions = server.complete(attributeDoc, { line: 1, character: 19 });
    const attributeLabels = attributeCompletions.map((item) => item.label);
    expect(attributeLabels).toContain('class');
    expect(attributeLabels).toContain('className');
  });

  it('supports go-to-definition and document symbols for .trs files', () => {
    const server = createLanguageServer({ workspaceRoot: '/tmp/app' });
    const source = [
      "import { createSignal } from '@jobet1995/reactivity';",
      "import Button from './Button.trs';",
      '',
      'export interface CounterProps {',
      '  readonly label?: string;',
      '}',
      '',
      'const initial = 0;',
      '',
      'function helper() {',
      '  return initial;',
      '}',
      '',
      'export default function Counter(props: CounterProps) {',
      '  const [count, setCount] = createSignal(initial);',
      '  return <Button onClick={() => setCount((value) => value + 1)}>{count()}</Button>;',
      '}',
      '',
      '@style',
      '.counter { color: red; }',
    ].join('\n');
    const uri = 'file:///tmp/app/Counter.trs';
    const document = doc(uri, 'tarsier', source);
    server.openDocument(document);

    const symbols = server.documentSymbols(document);
    expect(symbols.map((symbol) => symbol.name)).toEqual([
      'CounterProps',
      'initial',
      'helper',
      'Counter',
      '@style',
    ]);
    expect(symbols.find((symbol) => symbol.name === 'Counter')?.kind).toBe('component');
    expect(symbols.find((symbol) => symbol.name === 'helper')?.kind).toBe('function');
    expect(symbols.find((symbol) => symbol.name === 'initial')?.kind).toBe('const');
    expect(symbols.find((symbol) => symbol.name === '@style')?.kind).toBe('style');
    expect(symbols.find((symbol) => symbol.name === '@style')?.detail).toBe('scoped');

    const globalStyleDoc = doc(
      'file:///tmp/app/Page.tsx',
      'typescriptreact',
      'export default function Page() { return <main />; }\n@style global\nbody { margin: 0; }',
    );
    const pageSymbols = server.documentSymbols(globalStyleDoc);
    expect(
      pageSymbols.some((symbol) => symbol.name === 'Page' && symbol.kind === 'component'),
    ).toBe(true);

    const jsxPosition = positionOf(source, '<Button');
    const componentDefinition = server.definition(document, {
      line: jsxPosition.line,
      character: jsxPosition.character + 1,
    });
    expect(componentDefinition).not.toBeNull();
    expect(componentDefinition?.uri).toBe('file:///tmp/app/Button.trs');

    const localUse = positionOf(source, 'createSignal(initial)');
    const localDefinition = server.definition(document, {
      line: localUse.line + 0,
      character: localUse.character + 'createSignal('.length,
    });
    expect(localDefinition?.uri).toBe(uri);
    expect(localDefinition?.range.start.line).toBe(7);

    const helperUsePosition = positionOf(source, 'helper');
    const helperDefinition = server.definition(document, helperUsePosition);
    expect(helperDefinition?.uri).toBe(uri);
    expect(helperDefinition?.range.start.line).toBe(9);

    const buttonSource = 'export default function Button() { return <button>Button</button>; }\n';
    server.openDocument(doc('file:///tmp/app/Button.trs', 'tarsier', buttonSource));
    const resolved = server.goToDefinition(document, {
      line: jsxPosition.line,
      character: jsxPosition.character + 1,
    });
    expect(resolved?.uri).toBe('file:///tmp/app/Button.trs');
    expect(resolved?.range.start.line).toBe(0);
  });

  it('disposes resources cleanly', () => {
    const server = createLanguageServer({ workspaceRoot: '/tmp/app' });
    const uri = 'file:///tmp/app/Counter.tsx';
    const document = doc(uri, 'typescriptreact', 'export const Counter = () => <div />;');
    server.openDocument(document);
    expect(server.getDocument(uri)).toBeDefined();

    expect(() => server.dispose()).not.toThrow();
    expect(() => server.dispose()).not.toThrow();
    expect(server.getDocument(uri)).toBeUndefined();
    expect(server.diagnose(document)).toEqual([]);
    expect(server.getDiagnostics(uri)).toEqual([]);
    expect(server.complete(document, { line: 0, character: 0 })).toEqual([]);
    expect(server.documentSymbols(document)).toEqual([]);
    expect(server.definition(document, { line: 0, character: 0 })).toBeNull();
  });
});
