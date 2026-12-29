// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { compileSfc, parseSfc } from '../src/index.js';

const counterSource = [
  "import { createSignal } from '@tarsier/reactivity';",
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
  it.todo('returns the full source as code and a null style when no @style section is present');
  it.todo('splits the trailing @style section from the TypeScript + JSX module');
  it.todo('defaults @style sections to scoped and supports "@style global"');
  it.todo('rejects @style markers that are not at column 0 or appear more than once');
  it.todo('compiles the default export as the component with the automatic JSX runtime');
  it.todo('rewrites selectors with a generated scope id and leaves @style global unchanged');
  it.todo('emits development-runtime calls when dev mode is enabled');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => parseSfc(counterSource)).toThrowError(/parseSfc\(\) is not implemented/i);
    expect(() => parseSfc(counterSource, 'Counter.trs')).toThrowError(
      /parseSfc\(\) is not implemented/i,
    );
    expect(() => compileSfc(counterSource)).toThrowError(/compileSfc\(\) is not implemented/i);
  });
});
