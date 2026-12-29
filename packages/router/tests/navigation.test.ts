// @vitest-environment node

import { describe, expect, it } from 'vitest';
import {
  createHistoryAdapter,
  navigate,
  parsePath,
  parseQuery,
  stringifyQuery,
} from '../src/index.js';
import type { Router } from '../src/index.js';

describe('navigation', () => {
  it.todo('pushes and replaces history entries');
  it.todo('notifies listeners when the location changes');
  it.todo('parses pathname, search, and hash from a path');
  it.todo('parses and serialises query parameters with encoding');

  it('fails loudly while placeholder implementations are in place', () => {
    const router: Router = {
      current: () => null,
      navigate: () => Promise.resolve(),
      dispose: () => undefined,
    };

    expect(() => navigate(router, '/about')).toThrowError(/navigate\(\) is not implemented/i);
    expect(() => createHistoryAdapter()).toThrowError(/history integration is not implemented/i);
    expect(() => parsePath('/about?x=1#top')).toThrowError(/parsePath\(\) is not implemented/i);
    expect(() => parseQuery('x=1')).toThrowError(/parseQuery\(\) is not implemented/i);
    expect(() => stringifyQuery({ x: '1' })).toThrowError(/stringifyQuery\(\) is not implemented/i);
  });
});
