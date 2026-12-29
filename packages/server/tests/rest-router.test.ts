// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRestRouter } from '../src/index.js';
import type { ApiRequest, ApiResponse } from '../src/index.js';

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

describe('REST router', () => {
  it('matches static routes by method and path', async () => {
    const router = createRestRouter([
      {
        method: 'GET',
        path: '/api/health',
        handler: () => ({
          status: 200,
          headers: { 'content-type': 'application/json' },
          body: { ok: true },
        }),
      },
    ]);

    expect(router.routes).toHaveLength(1);
    const response = await router.handle(request({ path: '/api/health' }));
    expect(response).toEqual({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: { ok: true },
    });
  });

  it('extracts named parameters from dynamic segments', async () => {
    let receivedParams: Readonly<Record<string, string>> | undefined;
    const router = createRestRouter([
      {
        method: 'GET',
        path: '/api/posts/:slug/comments/:commentId',
        handler: (_request, context) => {
          receivedParams = context.params;
          return { status: 200, headers: {}, body: context.params };
        },
      },
    ]);

    const response = await router.handle(request({ path: '/api/posts/hello%20world/comments/42' }));

    expect(receivedParams).toEqual({ slug: 'hello world', commentId: '42' });
    expect(response?.body).toEqual({ slug: 'hello world', commentId: '42' });
  });

  it('returns null when no route matches', async () => {
    const router = createRestRouter([
      {
        method: 'GET',
        path: '/api/health',
        handler: () => ({ status: 200, headers: {}, body: 'ok' }),
      },
    ]);

    await expect(router.handle(request({ path: '/missing' }))).resolves.toBeNull();
    await expect(router.handle(request({ path: '/api/health/extra' }))).resolves.toBeNull();
  });

  it('passes query, headers, and body through the normalized request', async () => {
    let received: ApiRequest | undefined;
    const router = createRestRouter([
      {
        method: 'POST',
        path: '/api/items/:id',
        handler: (apiRequest) => {
          received = apiRequest;
          return { status: 201, headers: {}, body: { created: true } } as ApiResponse;
        },
      },
    ]);

    const incoming = request({
      method: 'POST',
      path: '/api/items/7',
      query: { dryRun: 'true' },
      headers: { authorization: 'Bearer token' },
      body: { name: 'Widget' },
    });
    const response = await router.handle(incoming);

    expect(received).toBe(incoming);
    expect(received?.query).toEqual({ dryRun: 'true' });
    expect(received?.headers).toEqual({ authorization: 'Bearer token' });
    expect(received?.body).toEqual({ name: 'Widget' });
    expect(response?.status).toBe(201);
  });

  it('does not match a route registered for a different HTTP method', async () => {
    let called = false;
    const router = createRestRouter([
      {
        method: 'POST',
        path: '/api/items',
        handler: () => {
          called = true;
          return { status: 201, headers: {}, body: null };
        },
      },
    ]);

    const response = await router.handle(request({ method: 'GET', path: '/api/items' }));
    expect(response).toBeNull();
    expect(called).toBe(false);
  });

  it('supports async handlers and trailing slashes', async () => {
    const router = createRestRouter([
      {
        method: 'GET',
        path: '/api/async/:id/',
        handler: async (_apiRequest, context) => {
          await Promise.resolve();
          return { status: 200, headers: {}, body: context.params.id };
        },
      },
    ]);

    const response = await router.handle(request({ path: '/api/async/99' }));
    expect(response?.body).toBe('99');
  });
});
