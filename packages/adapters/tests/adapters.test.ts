// @vitest-environment node
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import type { ApiRequest, TarsierServer } from '@tarsierjs/server';
import { toFetchHandler } from '../src/fetch/fetch-adapter.js';
import { toNodeHandler } from '../src/node/node-adapter.js';

const server: TarsierServer = {
  handle: () => Promise.resolve({ status: 204, headers: {}, body: null }),
};

interface ResponseState {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  ended: boolean;
  headersSent: boolean;
  writableEnded: boolean;
}

function createResponseMock(): { response: ServerResponse; state: ResponseState } {
  const state: ResponseState = {
    statusCode: 200,
    headers: {},
    body: '',
    ended: false,
    headersSent: false,
    writableEnded: false,
  };
  const response = {
    get statusCode(): number {
      return state.statusCode;
    },
    set statusCode(value: number) {
      state.statusCode = value;
    },
    get headersSent(): boolean {
      return state.headersSent;
    },
    get writableEnded(): boolean {
      return state.writableEnded;
    },
    setHeader(name: string, value: string): void {
      state.headers[name.toLowerCase()] = value;
    },
    end(chunk?: string | Uint8Array): void {
      if (typeof chunk === 'string') state.body += chunk;
      else if (chunk !== undefined) state.body += Buffer.from(chunk).toString('utf8');
      state.ended = true;
      state.writableEnded = true;
    },
  } as unknown as ServerResponse;
  return { response, state };
}

interface RequestOptions {
  readonly method?: string;
  readonly url?: string;
  readonly headers?: Record<string, string>;
  readonly body?: string;
}

function createRequestMock(options: RequestOptions = {}): IncomingMessage {
  const chunks = options.body !== undefined ? [Buffer.from(options.body)] : [];
  const request = Readable.from(chunks) as unknown as IncomingMessage;
  request.method = options.method ?? 'GET';
  request.url = options.url ?? '/';
  request.headers = options.headers ?? {};
  return request;
}

describe('host adapters', () => {
  it('toNodeHandler converts Node requests to ApiRequest and writes ApiResponse', async () => {
    let received: ApiRequest | undefined;
    const handler = toNodeHandler({
      handle: async (apiRequest) => {
        received = apiRequest;
        return {
          status: 201,
          headers: { 'x-powered-by': 'tarsier' },
          body: { created: true, id: 7 },
        };
      },
    });

    const req = createRequestMock({
      method: 'POST',
      url: '/api/items/7?dryRun=true&tag=hello%20world',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer secret',
      },
      body: JSON.stringify({ name: 'Widget' }),
    });
    const { response, state } = createResponseMock();

    await handler(req, response);

    expect(received?.method).toBe('POST');
    expect(received?.path).toBe('/api/items/7');
    expect(received?.query).toEqual({ dryRun: 'true', tag: 'hello world' });
    expect(received?.headers['authorization']).toBe('Bearer secret');
    expect(received?.headers['content-type']).toBe('application/json');
    expect(received?.body).toEqual({ name: 'Widget' });

    expect(state.statusCode).toBe(201);
    expect(state.headers['x-powered-by']).toBe('tarsier');
    expect(state.headers['content-type']).toBe('application/json');
    expect(JSON.parse(state.body)).toEqual({ created: true, id: 7 });
    expect(state.ended).toBe(true);
  });

  it('toFetchHandler converts Fetch Requests and returns Fetch Responses', async () => {
    let received: ApiRequest | undefined;
    const handler = toFetchHandler({
      handle: async (apiRequest) => {
        received = apiRequest;
        return {
          status: 201,
          headers: { 'x-test': 'yes' },
          body: { hello: 'world' },
        };
      },
    });

    const response = await handler(
      new Request('https://example.com/api/items?sort=asc&limit=2', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-token': 'abc',
        },
        body: JSON.stringify({ name: 'Tarsier' }),
      }),
    );

    expect(received?.method).toBe('POST');
    expect(received?.path).toBe('/api/items');
    expect(received?.query).toEqual({ sort: 'asc', limit: '2' });
    expect(received?.headers['x-token']).toBe('abc');
    expect(received?.body).toEqual({ name: 'Tarsier' });

    expect(response.status).toBe(201);
    expect(response.headers.get('x-test')).toBe('yes');
    expect(response.headers.get('content-type')).toBe('application/json');
    await expect(response.json()).resolves.toEqual({ hello: 'world' });
  });

  it('adapters merge response headers and serialise JSON bodies', async () => {
    const customServer: TarsierServer = {
      handle: async () => ({
        status: 200,
        headers: { 'Content-Type': 'application/vnd.tarsier+json', 'x-custom': 'yes' },
        body: { nested: [1, 2, 3] },
      }),
    };

    const nodeHandler = toNodeHandler(customServer);
    const { response: nodeResponse, state } = createResponseMock();
    await nodeHandler(createRequestMock({ url: '/' }), nodeResponse);
    expect(state.statusCode).toBe(200);
    expect(state.headers['content-type']).toBe('application/vnd.tarsier+json');
    expect(state.headers['x-custom']).toBe('yes');
    expect(JSON.parse(state.body)).toEqual({ nested: [1, 2, 3] });

    const fetchHandler = toFetchHandler(customServer);
    const fetchResponse = await fetchHandler(new Request('https://example.com/'));
    expect(fetchResponse.status).toBe(200);
    expect(fetchResponse.headers.get('content-type')).toBe('application/vnd.tarsier+json');
    expect(fetchResponse.headers.get('x-custom')).toBe('yes');
    await expect(fetchResponse.json()).resolves.toEqual({ nested: [1, 2, 3] });

    const emptyResponse = await toFetchHandler(server)(
      new Request('https://example.com/', { method: 'DELETE' }),
    );
    expect(emptyResponse.status).toBe(204);
    await expect(emptyResponse.text()).resolves.toBe('');
  });

  it('adapters propagate handler errors as 500 responses', async () => {
    const failingServer: TarsierServer = {
      handle: vi.fn(() => Promise.reject(new Error('handler failed'))),
    };

    const nodeHandler = toNodeHandler(failingServer);
    const { response: nodeResponse, state } = createResponseMock();
    await nodeHandler(createRequestMock({ url: '/boom' }), nodeResponse);
    expect(state.statusCode).toBe(500);
    expect(state.headers['content-type']).toBe('application/json');
    expect(JSON.parse(state.body)).toEqual({ error: 'Internal Server Error' });

    const fetchHandler = toFetchHandler(failingServer);
    const fetchResponse = await fetchHandler(new Request('https://example.com/boom'));
    expect(fetchResponse.status).toBe(500);
    expect(fetchResponse.headers.get('content-type')).toBe('application/json');
    await expect(fetchResponse.json()).resolves.toEqual({ error: 'Internal Server Error' });
  });

  it('handles non-JSON request bodies and node response errors defensively', async () => {
    let received: ApiRequest | undefined;
    const echoServer: TarsierServer = {
      handle: async (apiRequest) => {
        received = apiRequest;
        return { status: 200, headers: {}, body: `echo:${String(apiRequest.body)}` };
      },
    };

    const fetchResponse = await toFetchHandler(echoServer)(
      new Request('https://example.com/echo', {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body: 'plain text',
      }),
    );
    expect(received?.body).toBe('plain text');
    await expect(fetchResponse.text()).resolves.toBe('echo:plain text');

    const throwingResponse = {
      statusCode: 200,
      headersSent: false,
      writableEnded: false,
      setHeader: () => {
        throw new Error('socket closed');
      },
      end: () => undefined,
    } as unknown as ServerResponse;
    await expect(
      toNodeHandler(echoServer)(createRequestMock({ url: '/' }), throwingResponse),
    ).resolves.toBeUndefined();
  });
});
