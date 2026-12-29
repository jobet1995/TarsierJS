// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createRestClient } from '../src/index.js';

describe('REST client', () => {
  it.todo('builds request URLs from the base URL, path, and query parameters');
  it.todo('merges default and per-request headers');
  it.todo('serialises JSON request bodies and parses JSON responses');
  it.todo('exposes typed get, post, put, patch, and delete helpers');
  it.todo('surfaces non-success responses as descriptive errors');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createRestClient({ baseUrl: 'https://api.example.com' })).toThrowError(
      /createRestClient\(\) is not implemented/i,
    );
  });
});
