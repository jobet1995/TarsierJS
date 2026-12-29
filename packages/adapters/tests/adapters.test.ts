// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { TarsierServer } from '@tarsier/server';
import { toFetchHandler } from '../src/fetch/fetch-adapter.js';
import { toNodeHandler } from '../src/node/node-adapter.js';

const server: TarsierServer = {
  handle: () => Promise.resolve({ status: 204, headers: {}, body: null }),
};

describe('host adapters', () => {
  it.todo('toNodeHandler converts Node requests to ApiRequest and writes ApiResponse');
  it.todo('toFetchHandler converts Fetch Requests and returns Fetch Responses');
  it.todo('adapters merge response headers and serialise JSON bodies');
  it.todo('adapters propagate handler errors as 500 responses');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => toNodeHandler(server)).toThrowError(/toNodeHandler\(\) is not implemented/i);
    expect(() => toFetchHandler(server)).toThrowError(/toFetchHandler\(\) is not implemented/i);
  });
});
