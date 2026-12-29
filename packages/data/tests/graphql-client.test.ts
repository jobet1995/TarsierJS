// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createGraphQLClient } from '../src/index.js';

describe('GraphQL client', () => {
  it.todo('sends query documents with typed variables to the endpoint');
  it.todo('sends mutation documents and returns the typed data payload');
  it.todo('forwards operationName and per-request headers');
  it.todo('surfaces GraphQL errors consistently');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createGraphQLClient({ endpoint: 'https://api.example.com/graphql' })).toThrowError(
      /createGraphQLClient\(\) is not implemented/i,
    );
  });
});
