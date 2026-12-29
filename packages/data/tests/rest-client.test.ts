// @vitest-environment node

import { afterEach, describe, expect, it, vi } from 'vitest';
import { RestClientError, createRequestCache, createRestClient } from '../src/index.js';
import type { FetchLike, FetchRequestInit, FetchResponse } from '../src/index.js';

interface RecordedCall {
  readonly url: string;
  readonly init: FetchRequestInit | undefined;
}

function jsonResponse(body: unknown, status = 200, statusText = ''): FetchResponse {
  const text = JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    headers: { get: (name) => (name.toLowerCase() === 'content-type' ? 'application/json' : null) },
    text: async () => text,
    json: async () => body,
  };
}

function textResponse(body: string, status = 200, statusText = ''): FetchResponse {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    headers: { get: () => 'text/plain' },
    text: async () => body,
  };
}

function recorder(handler: (url: string, init: FetchRequestInit | undefined) => FetchResponse) {
  const calls: RecordedCall[] = [];
  const fetch: FetchLike = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init);
  };
  return { fetch, calls };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('REST client', () => {
  it('builds request URLs from the base URL, path, and query parameters', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ ok: true }));
    const client = createRestClient({ baseUrl: 'https://api.example.com/api/', fetch });

    await client.get('/users', {
      query: {
        page: 2,
        active: true,
        search: 'hello world',
        tag: ['a', 'b'],
        missing: null,
        skipped: undefined,
      },
    });
    expect(calls[0]?.url).toBe(
      'https://api.example.com/api/users?page=2&active=true&search=hello%20world&tag=a&tag=b',
    );

    await client.get('/items?sort=asc#frag', { query: { limit: 5 } });
    expect(calls[1]?.url).toBe('https://api.example.com/api/items?sort=asc&limit=5#frag');

    await client.get('relative', { query: { empty: [] } });
    expect(calls[2]?.url).toBe('https://api.example.com/api/relative');
  });

  it('merges default and per-request headers', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ ok: true }));
    const client = createRestClient({
      baseUrl: 'https://api.example.com',
      headers: {
        Authorization: 'Bearer token',
        'X-Default': 'yes',
        'X-Override': 'default',
      },
      fetch,
    });

    await client.get('/me', {
      headers: {
        'X-Override': 'request',
        'X-Request': 'yes',
        authorization: 'Bearer replaced',
      },
    });

    const headers = calls[0]?.init?.headers ?? {};
    expect(headers['X-Default']).toBe('yes');
    expect(headers['X-Override']).toBe('request');
    expect(headers['X-Request']).toBe('yes');
    expect(headers['authorization']).toBe('Bearer replaced');
    expect(Object.keys(headers).map((key) => key.toLowerCase())).not.toContain('authorization ');
    expect(
      Object.keys(headers).filter((key) => key.toLowerCase() === 'authorization'),
    ).toHaveLength(1);
  });

  it('serialises JSON request bodies and parses JSON responses', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ id: 'u1', name: 'Ada' }));
    const client = createRestClient({ baseUrl: 'https://api.example.com', fetch });

    const result = await client.post<{ id: string; name: string }>(
      '/users',
      { name: 'Ada' },
      { headers: { 'X-Trace': 'abc' } },
    );

    expect(result).toEqual({ id: 'u1', name: 'Ada' });
    expect(calls[0]?.init?.method).toBe('POST');
    expect(calls[0]?.init?.body).toBe(JSON.stringify({ name: 'Ada' }));
    expect(calls[0]?.init?.headers?.['Content-Type']).toBe('application/json');
    expect(calls[0]?.init?.headers?.['X-Trace']).toBe('abc');

    const textFetch = recorder(() => textResponse('plain text'));
    const textClient = createRestClient({
      baseUrl: 'https://api.example.com',
      fetch: textFetch.fetch,
    });
    await expect(textClient.get('/text')).resolves.toBe('plain text');

    const emptyFetch = recorder(() => ({ ok: true, status: 204, text: async () => '' }));
    const emptyClient = createRestClient({
      baseUrl: 'https://api.example.com',
      fetch: emptyFetch.fetch,
    });
    await expect(emptyClient.delete('/users/1')).resolves.toBeUndefined();
  });

  it('exposes typed get, post, put, patch, and delete helpers', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ ok: true }));
    const client = createRestClient({ baseUrl: 'https://api.example.com', fetch });

    await client.get('/resource');
    await client.post('/resource', { name: 'new' });
    await client.put('/resource/1', { name: 'updated' });
    await client.patch('/resource/1', { name: 'patched' });
    await client.delete('/resource/1', { query: { force: true } });
    await client.request('/custom', { method: 'PATCH', body: { custom: true }, query: { q: 1 } });

    expect(calls.map((call) => call.init?.method)).toEqual([
      'GET',
      'POST',
      'PUT',
      'PATCH',
      'DELETE',
      'PATCH',
    ]);
    expect(calls[0]?.init?.body).toBeUndefined();
    expect(calls[1]?.init?.body).toBe(JSON.stringify({ name: 'new' }));
    expect(calls[2]?.init?.body).toBe(JSON.stringify({ name: 'updated' }));
    expect(calls[3]?.init?.body).toBe(JSON.stringify({ name: 'patched' }));
    expect(calls[4]?.url).toBe('https://api.example.com/resource/1?force=true');
    expect(calls[5]?.init?.body).toBe(JSON.stringify({ custom: true }));
    expect(calls[5]?.url).toBe('https://api.example.com/custom?q=1');
  });

  it('surfaces non-success responses as descriptive errors', async () => {
    const { fetch } = recorder(() => jsonResponse({ message: 'User not found' }, 404, 'Not Found'));
    const client = createRestClient({ baseUrl: 'https://api.example.com', fetch });

    let caught: unknown;
    try {
      await client.get('/users/missing');
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(RestClientError);
    const error = caught as RestClientError;
    expect(error.status).toBe(404);
    expect(error.body).toEqual({ message: 'User not found' });
    expect(error.message).toMatch(/404/);
    expect(error.message).toMatch(/Not Found/);
    expect(error.message).toMatch(/User not found/);

    const textFetch = recorder(() => textResponse('server exploded', 500, 'Internal Server Error'));
    const textClient = createRestClient({
      baseUrl: 'https://api.example.com',
      fetch: textFetch.fetch,
    });
    await expect(textClient.get('/boom')).rejects.toThrowError(/500[\s\S]*server exploded/i);
  });

  it('uses an injected request cache and global fetch fallback', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ value: 1 }));
    const cache = createRequestCache({ ttlMs: 60_000 });
    const client = createRestClient({ baseUrl: 'https://api.example.com', fetch, cache });

    const [first, second] = await Promise.all([
      client.get<{ value: number }>('/cached'),
      client.get<{ value: number }>('/cached'),
    ]);
    expect(first).toEqual({ value: 1 });
    expect(second).toEqual({ value: 1 });
    await client.get('/cached');
    expect(calls).toHaveLength(1);

    const globalFetch = vi.fn(async () => jsonResponse({ ok: true }));
    vi.stubGlobal('fetch', globalFetch);
    const globalClient = createRestClient({ baseUrl: 'https://api.example.com' });
    await expect(globalClient.get('/health')).resolves.toEqual({ ok: true });
    expect(globalFetch).toHaveBeenCalledTimes(1);
  });
});
