// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { compileSfc, parseSfc } from '../src/index.js';

const counterSource = [
  "import { createSignal } from '@tarsierjs/reactivity';",
  '',
  'export default function Counter() {',
  '  const [count, setCount] = createSignal(0);',
  '  return <button onClick={() => setCount((value) => value + 1)}>Count: {count()}</button>;',
  '}',
  '',
  '@style',
  '.counter { font-weight: 600; }',
].join('\n');

describe('single-file components (.trs)', () => {
  it('returns the full source as code and a null style when no @style section is present', () => {
    const source = 'export default function Plain() { return <div />; }\n';
    const descriptor = parseSfc(source, 'Plain.trs');

    expect(descriptor.fileName).toBe('Plain.trs');
    expect(descriptor.code).toBe(source);
    expect(descriptor.style).toBeNull();
  });

  it('splits the trailing @style section from the TypeScript + JSX module', () => {
    const descriptor = parseSfc(counterSource, 'Counter.trs');

    expect(descriptor.fileName).toBe('Counter.trs');
    expect(descriptor.code).not.toContain('@style');
    expect(descriptor.code).toContain('export default function Counter()');
    expect(descriptor.code.endsWith('}')).toBe(true);
    expect(descriptor.style).not.toBeNull();
    expect(descriptor.style?.mode).toBe('scoped');
    expect(descriptor.style?.content).toBe('.counter { font-weight: 600; }');
    expect(descriptor.style?.loc).toEqual({
      start: counterSource.indexOf('.counter'),
      end: counterSource.length,
    });
  });

  it('defaults @style sections to scoped and supports "@style global"', () => {
    const globalSource = [
      'export default function Page() { return <main />; }',
      '@style global',
      'body { margin: 0; }',
    ].join('\n');
    const descriptor = parseSfc(globalSource, 'Page.trs');

    expect(descriptor.style?.mode).toBe('global');
    expect(descriptor.style?.content).toBe('body { margin: 0; }');
  });

  it('rejects @style markers that are not at column 0 or appear more than once', () => {
    expect(() =>
      parseSfc('export default () => null;\n  @style\n.a {}', 'Indented.trs'),
    ).toThrowError(/column 0/i);
    expect(() =>
      parseSfc('export default () => null;\n@style\n.a {}\n@style\n.b {}', 'Twice.trs'),
    ).toThrowError(/multiple @style/i);
    expect(() =>
      parseSfc('export default () => null;\n@style scoped\n.a {}', 'Invalid.trs'),
    ).toThrowError(/invalid @style marker/i);
  });

  it('compiles the default export as the component with the automatic JSX runtime', () => {
    const result = compileSfc(counterSource, {
      fileName: 'Counter.trs',
      scopeId: 'demo-scope',
    });

    expect(result.code).toContain('@tarsierjs/core/jsx-runtime');
    expect(result.code).toContain('export default function Counter');
    expect(result.code).not.toContain('@style');
    expect(result.code).not.toContain('<button');
    expect(result.code).toContain('data-tarsier-scope');
    expect(result.code).toContain('children: ["Count: ", () => count()]');
    expect(result.code).toContain('onClick: () => setCount');
    expect(result.map).toBeDefined();
    expect(result.descriptor.fileName).toBe('Counter.trs');
  });

  it('rewrites selectors with a generated scope id and leaves @style global unchanged', () => {
    const source = [
      'export default function Card() { return <div class="card" />; }',
      '',
      '@style',
      '.card { color: red; }',
      '.card:hover { color: blue; }',
      '@media (min-width: 600px) { .card::before { content: ""; } }',
      '@keyframes spin { from { opacity: 0; } to { opacity: 1; } }',
    ].join('\n');

    const scoped = compileSfc(source, { fileName: 'Card.trs', scopeId: 'card-scope' });
    expect(scoped.css).toContain('.card[data-tarsier-scope="card-scope"] {');
    expect(scoped.css).toContain('.card:hover[data-tarsier-scope="card-scope"] {');
    expect(scoped.css).toContain('.card[data-tarsier-scope="card-scope"]::before');
    expect(scoped.css).toContain('@keyframes spin { from { opacity: 0; } to { opacity: 1; } }');
    expect(scoped.code).toContain('"data-tarsier-scope": \'card-scope\'');

    const globalSource = [
      'export default function Card() { return <div class="card" />; }',
      '@style global',
      '.card { color: red; }',
    ].join('\n');
    const global = compileSfc(globalSource, { fileName: 'Card.trs' });
    expect(global.css).toBe('.card { color: red; }');
    expect(global.code).not.toContain('data-tarsier-scope');
  });

  it('emits development-runtime calls when dev mode is enabled', () => {
    const dev = compileSfc(counterSource, { fileName: 'Counter.trs', dev: true });

    expect(dev.code).toContain('@tarsierjs/core/jsx-dev-runtime');
    expect(dev.code).toContain('jsxDEV');
  });

  it('reports a clear error when the module has no default export', () => {
    expect(() =>
      compileSfc('export function NotDefault() { return <div />; }', { fileName: 'NoDefault.trs' }),
    ).toThrowError(/default export/i);
  });

  it('returns null CSS when there is no style section', () => {
    const result = compileSfc('export default function Plain() { return <div />; }', {
      fileName: 'Plain.trs',
    });

    expect(result.css).toBeNull();
  });
});
