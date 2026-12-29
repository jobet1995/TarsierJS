import { describe, expectTypeOf, it } from 'vitest';
import { createGraphQLClient, createRequestCache, createRestClient } from '@tarsierjs/data';
import type {
  GraphQLClient,
  GraphQLClientOptions,
  RequestCache,
  RestClient,
  RestClientOptions,
} from '@tarsierjs/data';

describe('data types', () => {
  it('types REST and GraphQL client factories', () => {
    expectTypeOf(createRestClient).parameter(0).toEqualTypeOf<RestClientOptions>();
    expectTypeOf(createRestClient).returns.toEqualTypeOf<RestClient>();
    expectTypeOf(createGraphQLClient).parameter(0).toEqualTypeOf<GraphQLClientOptions>();
    expectTypeOf(createGraphQLClient).returns.toEqualTypeOf<GraphQLClient>();
  });

  it('types REST convenience methods', () => {
    const getUser = (client: RestClient) => client.get<{ readonly id: string }>('/users/1');
    expectTypeOf(getUser).returns.toEqualTypeOf<Promise<{ readonly id: string }>>();

    const send = (client: RestClient, body: { readonly name: string }) =>
      client.post<{ readonly id: string }>('/users', body);
    expectTypeOf(send).returns.toEqualTypeOf<Promise<{ readonly id: string }>>();
  });

  it('types GraphQL query and mutation methods', () => {
    const query = (client: GraphQLClient) =>
      client.query<{ readonly viewer: string }, { readonly id: string }>(
        'query Viewer($id: ID!) { viewer(id: $id) }',
        { variables: { id: '1' } },
      );
    expectTypeOf(query).returns.toEqualTypeOf<Promise<{ readonly viewer: string }>>();

    const mutate = (client: GraphQLClient) =>
      client.mutate<{ readonly ok: boolean }>('mutation { ping }');
    expectTypeOf(mutate).returns.toEqualTypeOf<Promise<{ readonly ok: boolean }>>();
  });

  it('types the shared request cache', () => {
    expectTypeOf(createRequestCache).returns.toEqualTypeOf<RequestCache>();
    expectTypeOf<RequestCache['get']>().toBeFunction();
    expectTypeOf<RequestCache['set']>().toBeFunction();
  });
});
