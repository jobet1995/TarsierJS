// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { parseSourceFile } from '../src/index.js';

describe('parser', () => {
  it.todo('parses TSX with the TypeScript compiler API');
  it.todo('reports syntactic diagnostics without reimplementing the TypeScript parser');
  it.todo('preserves source locations for JSX nodes');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => parseSourceFile('const App = () => <div />;')).toThrowError(
      /parseSourceFile\(\) is not implemented/i,
    );
  });
});
