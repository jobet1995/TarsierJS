// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createGraphQLHandler } from '../src/index.js';

describe('GraphQL endpoint handler', () => {
  it.todo('accepts POST operations with query, variables, and operationName');
  it.todo('builds the per-request GraphQL context from the normalized request');
  it.todo('returns JSON responses with the configured status code');
  it.todo('reports GraphQL validation and execution errors consistently');
  it.todo('ignores requests for paths other than the configured endpoint path');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createGraphQLHandler({ schema: {} })).toThrowError(
      /createGraphQLHandler\(\) is not implemented/i,
    );
  });
});
