// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { GraphQLClientError, createGraphQLClient, createRequestCache } from '../src/index.js';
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

function recorder(handler: (url: string, init: FetchRequestInit | undefined) => FetchResponse) {
  const calls: RecordedCall[] = [];
  const fetch: FetchLike = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init);
  };
  return { fetch, calls };
}

function parseBody(init: FetchRequestInit | undefined): Record<string, unknown> {
  return JSON.parse(init?.body ?? '{}') as Record<string, unknown>;
}

describe('GraphQL client', () => {
  it('sends query documents with typed variables to the endpoint', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ data: { user: { id: '1' } } }));
    const client = createGraphQLClient({
      endpoint: 'https://api.example.com/graphql',
      headers: { Authorization: 'Bearer token' },
      fetch,
    });

    const document = 'query User($id: ID!) { user(id: $id) { id } }';
    const data = await client.query<{ user: { id: string } }, { id: string }>(document, {
      variables: { id: '1' },
    });

    expect(data).toEqual({ user: { id: '1' } });
    expect(calls[0]?.url).toBe('https://api.example.com/graphql');
    expect(calls[0]?.init?.method).toBe('POST');
    expect(calls[0]?.init?.headers?.['Content-Type']).toBe('application/json');
    expect(calls[0]?.init?.headers?.['Authorization']).toBe('Bearer token');
    expect(parseBody(calls[0]?.init)).toEqual({ query: document, variables: { id: '1' } });
  });

  it('sends mutation documents and returns the typed data payload', async () => {
    const { fetch, calls } = recorder(() =>
      jsonResponse({ data: { updateUser: { id: '2', name: 'Grace' } } }),
    );
    const client = createGraphQLClient({ url: 'https://api.example.com/graphql', fetch });

    const data = await client.mutate<{ updateUser: { id: string; name: string } }>(
      'mutation Update($id: ID!) { updateUser(id: $id) { id name } }',
      { variables: { id: '2' } },
    );

    expect(data).toEqual({ updateUser: { id: '2', name: 'Grace' } });
    expect(parseBody(calls[0]?.init)['query']).toMatch(/^mutation Update/);
    expect(calls[0]?.init?.headers?.['Content-Type']).toBe('application/json');
  });

  it('forwards operationName and per-request headers', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ data: { viewer: 'ada' } }));
    const client = createGraphQLClient({
      endpoint: 'https://api.example.com/graphql',
      headers: { Authorization: 'Bearer token', 'X-Default': 'yes' },
      fetch,
    });

    const document = 'query User { viewer } query Admin { viewer }';
    await client.query(document, {
      operationName: 'User',
      headers: { 'X-Trace': 'trace-1', 'X-Default': 'override' },
    });

    expect(parseBody(calls[0]?.init)['operationName']).toBe('User');
    const headers = calls[0]?.init?.headers ?? {};
    expect(headers['Authorization']).toBe('Bearer token');
    expect(headers['X-Trace']).toBe('trace-1');
    expect(headers['X-Default']).toBe('override');
  });

  it('surfaces GraphQL errors consistently, including partial data', async () => {
    const { fetch } = recorder(() =>
      jsonResponse({
        data: { user: { id: '1', name: 'Ada' } },
        errors: [
          {
            message: 'Bio failed',
            path: ['user', 'bio'],
            extensions: { code: 'FORBIDDEN' },
          },
        ],
      }),
    );
    const client = createGraphQLClient({ endpoint: 'https://api.example.com/graphql', fetch });

    let caught: unknown;
    try {
      await client.query('query { user { id bio } }');
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(GraphQLClientError);
    const error = caught as GraphQLClientError;
    expect(error.message).toMatch(/Bio failed/);
    expect(error.errors).toEqual([
      { message: 'Bio failed', path: ['user', 'bio'], extensions: { code: 'FORBIDDEN' } },
    ]);
    expect(error.data).toEqual({ user: { id: '1', name: 'Ada' } });

    const errorFetch = recorder(() => jsonResponse({ errors: [{ message: 'Unauthorized' }] }));
    const errorClient = createGraphQLClient({
      endpoint: 'https://api.example.com/graphql',
      fetch: errorFetch.fetch,
    });
    await expect(errorClient.query('query { viewer }')).rejects.toThrowError(/Unauthorized/);

    const httpErrorFetch = recorder(() => jsonResponse({ message: 'Down' }, 503, 'Unavailable'));
    const httpErrorClient = createGraphQLClient({
      endpoint: 'https://api.example.com/graphql',
      fetch: httpErrorFetch.fetch,
    });
    await expect(httpErrorClient.query('query { viewer }')).rejects.toThrowError(/503[\s\S]*Down/);
  });

  it('caches queries but not mutations when a request cache is provided', async () => {
    const { fetch, calls } = recorder(() => jsonResponse({ data: { viewer: 'ada' } }));
    const cache = createRequestCache({ ttlMs: 60_000 });
    const client = createGraphQLClient({
      endpoint: 'https://api.example.com/graphql',
      fetch,
      cache,
    });

    const queryDoc = 'query Viewer { viewer }';
    await client.query(queryDoc);
    await client.query(queryDoc);
    expect(calls).toHaveLength(1);

    await client.query(queryDoc, { variables: { id: '2' } });
    expect(calls).toHaveLength(2);

    const mutationDoc = 'mutation Ping { ping }';
    await client.mutate(mutationDoc);
    await client.mutate(mutationDoc);
    expect(calls).toHaveLength(4);
  });
});
