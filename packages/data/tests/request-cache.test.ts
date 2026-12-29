// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createRequestCache } from '../src/index.js';

describe('request cache', () => {
  it.todo('stores and retrieves values by key');
  it.todo('expires entries after the configured time-to-live');
  it.todo('deduplicates concurrent requests for the same key');
  it.todo('clears all entries');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createRequestCache()).toThrowError(/createRequestCache\(\) is not implemented/i);
    expect(() => createRequestCache({ ttlMs: 5000 })).toThrowError(
      /createRequestCache\(\) is not implemented/i,
    );
  });
});
