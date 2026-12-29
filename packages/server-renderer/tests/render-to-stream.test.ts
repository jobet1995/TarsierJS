// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { renderToStream } from '../src/index.js';

describe('renderToStream', () => {
  it.todo('yields HTML chunks as an async iterable');
  it.todo('flushes the shell before awaiting slower Suspense-like boundaries');
  it.todo('propagates rendering errors to the consumer');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => renderToStream(() => null)).toThrowError(/renderToStream\(\) is not implemented/i);
  });
});
