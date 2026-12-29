// Public types for the GraphQL client.
import type { RequestCache } from '../cache/request-cache.js';
import type { FetchLike } from '../shared/fetch-types.js';

/** Variables passed to a GraphQL operation. */
export type GraphQLVariables = Readonly<Record<string, unknown>>;

/** A single GraphQL error returned in an operation result. */
export interface GraphQLError {
  readonly message: string;
  readonly path?: readonly (string | number)[];
  readonly extensions?: Readonly<Record<string, unknown>>;
}

/** Shared options for `createGraphQLClient`. */
interface GraphQLClientBaseOptions {
  /** Default headers merged into every request. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Fetch implementation; defaults to `globalThis.fetch` when available. */
  readonly fetch?: FetchLike;
  /** Optional shared request cache used for queries. */
  readonly cache?: RequestCache;
}

/** Options for `createGraphQLClient`; provide an endpoint (or its `url` alias). */
export type GraphQLClientOptions = GraphQLClientBaseOptions &
  (
    | { readonly endpoint: string; readonly url?: string }
    | { readonly endpoint?: string; readonly url: string }
  );

/** Per-operation options for a GraphQL request. */
export interface GraphQLRequestOptions<TVariables extends GraphQLVariables = GraphQLVariables> {
  /** Variables for the operation. */
  readonly variables?: TVariables;
  /** Operation name when the document contains multiple operations. */
  readonly operationName?: string;
  /** Headers merged over the client defaults. */
  readonly headers?: Readonly<Record<string, string>>;
}

/** Typed GraphQL client. */
export interface GraphQLClient {
  /** Executes a GraphQL query document and resolves to its `data` payload. */
  query<TData = unknown, TVariables extends GraphQLVariables = GraphQLVariables>(
    document: string,
    options?: GraphQLRequestOptions<TVariables>,
  ): Promise<TData>;
  /** Executes a GraphQL mutation document and resolves to its `data` payload. */
  mutate<TData = unknown, TVariables extends GraphQLVariables = GraphQLVariables>(
    document: string,
    options?: GraphQLRequestOptions<TVariables>,
  ): Promise<TData>;
}
