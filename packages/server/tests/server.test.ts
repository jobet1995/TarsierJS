// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  composeMiddleware,
  createGraphQLHandler,
  createRestRouter,
  createServer,
} from '../src/index.js';
import type { ApiRequest, ApiResponse, Middleware } from '../src/index.js';

function request(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    method: 'GET',
    path: '/',
    query: {},
    headers: {},
    body: undefined,
    ...overrides,
  };
}

describe('server', () => {
  it('routes REST requests through registered routers', async () => {
    const rest = createRestRouter([
      {
        method: 'GET',
        path: '/api/posts/:slug',
        handler: (_apiRequest, context) => ({
          status: 200,
          headers: { 'content-type': 'application/json' },
          body: { slug: context.params.slug },
        }),
      },
    ]);
    const server = createServer({ rest: [rest] });

    const response = await server.handle(request({ path: '/api/posts/hello' }));
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ slug: 'hello' });
  });

  it('routes GraphQL requests through registered handlers and falls back for other paths', async () => {
    const execute = vi.fn(async () => ({ data: { hello: 'world' } }));
    const graphql = createGraphQLHandler({ schema: { execute } });
    const fallback = vi.fn((): ApiResponse => ({
      status: 200,
      headers: { 'content-type': 'text/html' },
      body: '<h1>Page</h1>',
    }));
    const server = createServer({ graphql: [graphql], fallback });

    const graphqlResponse = await server.handle(
      request({ method: 'POST', path: '/graphql', body: { query: '{ hello }' } }),
    );
    expect(graphqlResponse.status).toBe(200);
    expect(graphqlResponse.body).toEqual({ data: { hello: 'world' } });

    const pageResponse = await server.handle(request({ path: '/about' }));
    expect(pageResponse.status).toBe(200);
    expect(pageResponse.body).toBe('<h1>Page</h1>');
    expect(fallback).toHaveBeenCalledTimes(1);
  });

  it('runs middleware in order around the matched handler', async () => {
    const calls: string[] = [];
    const middleware: Middleware[] = [
      async (apiRequest, next) => {
        calls.push(`first:before:${apiRequest.path}`);
        const response = await next();
        calls.push('first:after');
        return {
          ...response,
          headers: { ...response.headers, 'x-first': 'done' },
        };
      },
      async (_apiRequest, next) => {
        calls.push('second:before');
        const response = await next();
        calls.push('second:after');
        return {
          ...response,
          headers: { ...response.headers, 'x-second': 'done' },
        };
      },
    ];
    const rest = createRestRouter([
      {
        method: 'GET',
        path: '/api/hello',
        handler: () => {
          calls.push('handler');
          return { status: 200, headers: {}, body: { message: 'hi' } };
        },
      },
    ]);
    const server = createServer({ middleware, rest: [rest] });

    const response = await server.handle(request({ path: '/api/hello' }));

    expect(calls).toEqual([
      'first:before:/api/hello',
      'second:before',
      'handler',
      'second:after',
      'first:after',
    ]);
    expect(response.headers).toEqual({ 'x-second': 'done', 'x-first': 'done' });
    expect(response.body).toEqual({ message: 'hi' });
  });

  it('supports middleware short-circuiting', async () => {
    const terminal = vi.fn(() => ({ status: 200, headers: {}, body: 'terminal' }));
    const later = vi.fn(async (_request: ApiRequest, next: () => Promise<ApiResponse>) => next());
    const shortCircuit: Middleware = () => {
      return Promise.resolve({ status: 401, headers: {}, body: { error: 'Unauthorized' } });
    };
    const server = createServer({
      middleware: [shortCircuit, later],
      fallback: terminal,
    });

    const response = await server.handle(request({ path: '/private' }));
    expect(response.status).toBe(401);
    expect(later).not.toHaveBeenCalled();
    expect(terminal).not.toHaveBeenCalled();
  });

  it('uses the fallback handler for unmatched requests', async () => {
    const rest = createRestRouter([
      {
        method: 'GET',
        path: '/api/known',
        handler: () => ({ status: 200, headers: {}, body: 'known' }),
      },
    ]);
    const server = createServer({
      rest: [rest],
      fallback: (apiRequest) => ({
        status: 200,
        headers: { 'x-fallback': 'true' },
        body: `fallback:${apiRequest.path}`,
      }),
    });

    const response = await server.handle(request({ path: '/unknown' }));
    expect(response.status).toBe(200);
    expect(response.headers['x-fallback']).toBe('true');
    expect(response.body).toBe('fallback:/unknown');
  });

  it('returns 404 without a fallback and 500 when a handler throws', async () => {
    const emptyServer = createServer();
    const notFound = await emptyServer.handle(request({ path: '/missing' }));
    expect(notFound.status).toBe(404);
    expect(notFound.headers['content-type']).toBe('application/json');
    expect(notFound.body).toEqual({ error: 'Not Found' });

    const throwingRest = createRestRouter([
      {
        method: 'GET',
        path: '/api/boom',
        handler: async () => {
          throw new Error('boom');
        },
      },
    ]);
    const throwingServer = createServer({ rest: [throwingRest] });
    const failure = await throwingServer.handle(request({ path: '/api/boom' }));
    expect(failure.status).toBe(500);
    expect(failure.headers['content-type']).toBe('application/json');
    expect(failure.body).toEqual({ error: 'Internal Server Error' });
  });

  it('composes middleware around a terminal handler and propagates errors', async () => {
    const order: string[] = [];
    const handler = composeMiddleware(
      [
        async (_apiRequest, next) => {
          order.push('one:before');
          const response = await next();
          order.push('one:after');
          return response;
        },
        async (_apiRequest, next) => {
          order.push('two:before');
          const response = await next();
          order.push('two:after');
          return response;
        },
      ],
      async () => {
        await Promise.resolve();
        order.push('handler');
        return { status: 204, headers: {}, body: null };
      },
    );

    const response = await handler(request());
    expect(response.status).toBe(204);
    expect(order).toEqual(['one:before', 'two:before', 'handler', 'two:after', 'one:after']);

    const failing = composeMiddleware([], () => {
      throw new Error('sync failure');
    });
    await expect(failing(request())).rejects.toThrow('sync failure');
  });
});
