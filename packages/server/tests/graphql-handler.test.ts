// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createGraphQLHandler } from '../src/index.js';
import type { ApiRequest } from '../src/index.js';

function request(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    method: 'POST',
    path: '/graphql',
    query: {},
    headers: {},
    body: undefined,
    ...overrides,
  };
}

interface ExecutionInput {
  readonly query: string;
  readonly variables: Readonly<Record<string, unknown>>;
  readonly operationName: string | undefined;
  readonly context: unknown;
}

describe('GraphQL endpoint handler', () => {
  it('accepts POST operations with query, variables, and operationName', async () => {
    const execute = vi.fn(async (input: ExecutionInput) => ({
      data: { received: input.query, variables: input.variables },
    }));
    const handler = createGraphQLHandler({ schema: { execute } });

    const response = await handler(
      request({
        body: {
          query: 'query GetUser($id: ID!) { user(id: $id) { id } }',
          variables: { id: 'user-1' },
          operationName: 'GetUser',
        },
      }),
    );

    expect(execute).toHaveBeenCalledTimes(1);
    const input = execute.mock.calls[0]?.[0];
    expect(input?.query).toBe('query GetUser($id: ID!) { user(id: $id) { id } }');
    expect(input?.variables).toEqual({ id: 'user-1' });
    expect(input?.operationName).toBe('GetUser');
    expect(response).toEqual({
      status: 200,
      headers: { 'content-type': 'application/json' },
      body: {
        data: {
          received: 'query GetUser($id: ID!) { user(id: $id) { id } }',
          variables: { id: 'user-1' },
        },
      },
    });
  });

  it('supports GET operations through query parameters and callable schemas', async () => {
    const schema = vi.fn(async (input: ExecutionInput) => ({
      data: { operation: input.operationName, variables: input.variables },
    }));
    const handler = createGraphQLHandler({ schema });

    const response = await handler(
      request({
        method: 'GET',
        query: {
          query: 'query Ping($x: Int) { ping(x: $x) }',
          variables: '{"x":3}',
          operationName: 'Ping',
        },
      }),
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: { operation: 'Ping', variables: { x: 3 } },
    });
  });

  it('builds the per-request GraphQL context from the normalized request', async () => {
    const execute = vi.fn(async (input: ExecutionInput) => ({
      data: { context: input.context },
    }));
    const handler = createGraphQLHandler({
      schema: { execute },
      context: (apiRequest) => ({
        userId: apiRequest.headers['x-user-id'],
        path: apiRequest.path,
        query: apiRequest.query,
      }),
    });

    const response = await handler(
      request({
        path: '/graphql',
        query: { preview: '1' },
        headers: { 'x-user-id': 'user-42' },
        body: { query: '{ viewer { id } }' },
      }),
    );

    expect(response.body).toEqual({
      data: {
        context: {
          userId: 'user-42',
          path: '/graphql',
          query: { preview: '1' },
        },
      },
    });
  });

  it('returns JSON responses with the configured status code', async () => {
    const handler = createGraphQLHandler({
      schema: { execute: async () => ({ data: { ok: true } }) },
      status: 201,
    });

    const response = await handler(request({ body: { query: '{ ok }' } }));

    expect(response.status).toBe(201);
    expect(response.headers).toEqual({ 'content-type': 'application/json' });
    expect(response.body).toEqual({ data: { ok: true } });
  });

  it('reports GraphQL validation and execution errors consistently', async () => {
    const validationHandler = createGraphQLHandler({
      schema: {
        execute: async () => ({ errors: [{ message: 'Cannot query field "bad".' }] }),
      },
    });
    const validation = await validationHandler(request({ body: { query: '{ bad }' } }));
    expect(validation.status).toBe(200);
    expect(validation.headers['content-type']).toBe('application/json');
    expect(validation.body).toEqual({ errors: [{ message: 'Cannot query field "bad".' }] });

    const executionHandler = createGraphQLHandler({
      schema: {
        execute: async () => {
          throw new Error('Resolver exploded.');
        },
      },
    });
    const execution = await executionHandler(request({ body: { query: '{ boom }' } }));
    expect(execution.status).toBe(500);
    expect(execution.headers['content-type']).toBe('application/json');
    expect(execution.body).toEqual({ errors: [{ message: 'Resolver exploded.' }] });

    const malformed = await executionHandler(request({ body: {} }));
    expect(malformed.status).toBe(400);
    expect(malformed.body).toEqual({ errors: [{ message: 'GraphQL query is required.' }] });
  });

  it('returns a descriptive 501 when the schema is not executable', async () => {
    const handler = createGraphQLHandler({ schema: {} });
    const response = await handler(request({ body: { query: '{ hello }' } }));

    expect(response.status).toBe(501);
    expect(response.headers['content-type']).toBe('application/json');
    expect(response.body).toEqual({
      errors: [expect.objectContaining({ message: expect.stringMatching(/not executable/i) })],
    });
  });

  it('ignores requests for paths other than the configured endpoint path', async () => {
    const execute = vi.fn();
    const handler = createGraphQLHandler({ schema: { execute }, path: '/api/graphql' });

    const wrongPath = await handler(request({ path: '/graphql', body: { query: '{ hello }' } }));
    expect(wrongPath.status).toBe(404);
    expect(execute).not.toHaveBeenCalled();

    const rightPath = await handler(
      request({ path: '/api/graphql', body: { query: '{ hello }' } }),
    );
    expect(rightPath.status).toBe(200);
    expect(execute).toHaveBeenCalledTimes(1);

    const unsupportedMethod = await handler(
      request({ method: 'PUT', path: '/api/graphql', body: { query: '{ hello }' } }),
    );
    expect(unsupportedMethod.status).toBe(405);
  });
});
