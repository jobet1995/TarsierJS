// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { composeMiddleware, createServer } from '../src/index.js';

describe('server', () => {
  it.todo('routes REST requests through registered routers');
  it.todo('routes GraphQL requests through registered handlers');
  it.todo('runs middleware in order around the matched handler');
  it.todo('uses the fallback handler for unmatched requests');
  it.todo('returns 404 without a fallback and 500 when a handler throws');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createServer()).toThrowError(/createServer\(\) is not implemented/i);
    expect(() =>
      composeMiddleware([], () => ({ status: 204, headers: {}, body: null })),
    ).toThrowError(/composeMiddleware\(\) is not implemented/i);
  });
});
