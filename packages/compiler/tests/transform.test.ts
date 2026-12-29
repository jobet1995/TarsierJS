// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { parseSourceFile, transformJsx, transformTypeScript } from '../src/index.js';

function sourceText(file: ReturnType<typeof parseSourceFile>): string {
  return file.getFullText();
}

describe('transform', () => {
  it('lowers JSX using the automatic runtime and the configured import source', () => {
    const source = parseSourceFile(
      'export const App = () => <button class="x">Hello</button>;',
      'App.tsx',
    );
    const lowered = transformJsx(source, { jsxImportSource: '@acme/ui' });
    const text = sourceText(lowered);

    expect(text).toContain('from "@acme/ui/jsx-runtime"');
    expect(text).toContain('jsx');
    expect(text).not.toContain('<button');
  });

  it('erases TypeScript-only syntax before JSX lowering', () => {
    const source = parseSourceFile(
      [
        "import type { JSX } from '@jobet1995/core/jsx-runtime';",
        'interface Props { readonly label: string }',
        'type Value = number;',
        'export function Badge(props: Props): JSX.Element {',
        '  const value: Value = 1;',
        '  return <span>{props.label}: {value}</span>;',
        '}',
      ].join('\n'),
      'Badge.tsx',
    );

    const erased = transformTypeScript(source);
    const erasedText = sourceText(erased);
    expect(erasedText).not.toContain('interface Props');
    expect(erasedText).not.toContain('type Value');
    expect(erasedText).not.toContain(': Props');
    expect(erasedText).not.toContain(': Value');
    expect(erasedText).toContain('<span>');

    const loweredText = sourceText(transformJsx(erased));
    expect(loweredText).toContain('@jobet1995/core/jsx-runtime');
    expect(loweredText).not.toContain('<span>');
    expect(loweredText).toContain('props.label');
  });

  it('preserves component props, spread attributes, and children order', () => {
    const source = parseSourceFile(
      [
        'export function Card(props: { name: string; rest: Record<string, unknown> }) {',
        '  return (',
        '    <section {...props.rest} id="card">',
        '      <h1>First</h1>',
        '      {props.name}',
        '      <p>Last</p>',
        '    </section>',
        '  );',
        '}',
      ].join('\n'),
      'Card.tsx',
    );

    const text = sourceText(transformJsx(transformTypeScript(source)));

    expect(text).toContain('jsxs');
    expect(text).toContain('jsx');
    expect(text).toContain('...props.rest');
    expect(text).toContain('id: "card"');
    const firstIndex = text.indexOf('"First"');
    const nameIndex = text.indexOf('props.name');
    const lastIndex = text.indexOf('"Last"');
    expect(firstIndex).toBeGreaterThan(-1);
    expect(nameIndex).toBeGreaterThan(firstIndex);
    expect(lastIndex).toBeGreaterThan(nameIndex);
  });

  it('emits development-runtime calls when the development option is enabled', () => {
    const source = parseSourceFile('export const App = () => <div>dev</div>;', 'App.tsx');
    const text = sourceText(transformJsx(source, { development: true }));

    expect(text).toContain('@jobet1995/core/jsx-dev-runtime');
    expect(text).toContain('jsxDEV');
  });
});
