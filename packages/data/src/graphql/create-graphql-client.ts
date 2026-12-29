// Typed GraphQL client implementation.
import type { RequestCache } from '../cache/request-cache.js';
import type { FetchRequestInit, FetchLike } from '../shared/fetch-types.js';
import {
  cachedRequest,
  mergeHeaders,
  readFetchResponse,
  resolveFetch,
  safeStringify,
  setHeaderIfMissing,
  stableStringify,
} from '../internal/http.js';
import type {
  GraphQLClient,
  GraphQLClientOptions,
  GraphQLError,
  GraphQLRequestOptions,
  GraphQLVariables,
} from './graphql-types.js';

/** Error thrown for GraphQL operation errors or failed HTTP requests. */
export class GraphQLClientError extends Error {
  readonly errors: readonly GraphQLError[];
  readonly data: unknown;
  readonly status: number | undefined;
  readonly body: unknown;

  constructor(
    message: string,
    details: {
      readonly errors: readonly GraphQLError[];
      readonly data?: unknown;
      readonly status?: number;
      readonly body?: unknown;
    },
  ) {
    super(message);
    this.name = 'GraphQLClientError';
    this.errors = details.errors;
    this.data = details.data;
    this.status = details.status;
    this.body = details.body;
  }
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeErrors(rawErrors: readonly unknown[]): GraphQLError[] {
  const errors: GraphQLError[] = [];
  for (const raw of rawErrors) {
    if (!isRecord(raw)) {
      errors.push({ message: String(raw) });
      continue;
    }
    const message = typeof raw['message'] === 'string' ? raw['message'] : 'GraphQL error';
    const rawPath = raw['path'];
    const path: (string | number)[] = [];
    if (Array.isArray(rawPath)) {
      for (const segment of rawPath) {
        if (typeof segment === 'string' || typeof segment === 'number') path.push(segment);
      }
    }
    const rawExtensions = raw['extensions'];
    const extensions = isRecord(rawExtensions)
      ? (rawExtensions as Readonly<Record<string, unknown>>)
      : undefined;
    errors.push({
      message,
      ...(path.length > 0 ? { path } : {}),
      ...(extensions !== undefined ? { extensions } : {}),
    });
  }
  return errors;
}

function operationKey(
  endpoint: string,
  document: string,
  options: GraphQLRequestOptions | undefined,
  headers: Readonly<Record<string, string>>,
): string {
  return stableStringify([
    'graphql',
    'query',
    endpoint,
    document,
    options?.operationName ?? null,
    options?.variables ?? null,
    headers,
  ]);
}

/**
 * Creates a typed GraphQL client.
 */
export function createGraphQLClient(options: GraphQLClientOptions): GraphQLClient {
  const endpoint = options.endpoint ?? options.url;
  if (typeof endpoint !== 'string' || endpoint.trim() === '') {
    throw new Error('@jobet1995/data: createGraphQLClient() requires an endpoint URL.');
  }
  const endpointUrl: string = endpoint;
  const defaultHeaders = options.headers;
  const injectedFetch: FetchLike | undefined = options.fetch;
  const cache: RequestCache | undefined = options.cache;

  async function execute<TData, TVariables extends GraphQLVariables>(
    document: string,
    requestOptions?: GraphQLRequestOptions<TVariables>,
  ): Promise<TData> {
    const headers = mergeHeaders(defaultHeaders, requestOptions?.headers);
    setHeaderIfMissing(headers, 'Content-Type', 'application/json');

    const payload: Record<string, unknown> = { query: document };
    if (requestOptions?.variables !== undefined) payload['variables'] = requestOptions.variables;
    if (requestOptions?.operationName !== undefined) {
      payload['operationName'] = requestOptions.operationName;
    }

    const body = JSON.stringify(payload);
    const init: FetchRequestInit = { method: 'POST', headers };
    if (body !== undefined) init.body = body;

    const fetchImpl = resolveFetch(injectedFetch);
    const response = await fetchImpl(endpointUrl, init);
    const parsed = await readFetchResponse(response);

    if (!parsed.ok) {
      const detail =
        parsed.rawText !== undefined && parsed.rawText !== ''
          ? parsed.rawText
          : safeStringify(parsed.value);
      const statusLabel = parsed.statusText !== '' ? ` ${parsed.statusText}` : '';
      const suffix = detail !== '' ? `: ${detail}` : '';
      throw new GraphQLClientError(
        `GraphQL request to ${endpointUrl} failed with status ${parsed.status}${statusLabel}${suffix}`,
        {
          errors: [],
          data: parsed.value,
          status: parsed.status,
          body: parsed.value,
        },
      );
    }

    const responseValue = parsed.value;
    if (!isRecord(responseValue)) {
      throw new GraphQLClientError(`GraphQL response from ${endpointUrl} was not a JSON object.`, {
        errors: [],
        data: responseValue,
        status: parsed.status,
        body: responseValue,
      });
    }

    const rawErrors = responseValue['errors'];
    if (rawErrors !== undefined && rawErrors !== null) {
      const errorList = Array.isArray(rawErrors) ? rawErrors : [rawErrors];
      if (errorList.length > 0) {
        const errors = normalizeErrors(errorList);
        const messages = errors.map((error) => error.message).join('; ');
        throw new GraphQLClientError(`GraphQL request failed: ${messages}`, {
          errors,
          data: responseValue['data'],
          status: parsed.status,
          body: responseValue,
        });
      }
    }

    return responseValue['data'] as TData;
  }

  return {
    query<TData = unknown, TVariables extends GraphQLVariables = GraphQLVariables>(
      document: string,
      requestOptions?: GraphQLRequestOptions<TVariables>,
    ): Promise<TData> {
      const executeQuery = (): Promise<TData> =>
        execute<TData, TVariables>(document, requestOptions);
      if (!cache) return executeQuery();
      const headers = mergeHeaders(defaultHeaders, requestOptions?.headers);
      const key = operationKey(endpointUrl, document, requestOptions, headers);
      return cachedRequest<TData>(cache, key, executeQuery);
    },
    mutate<TData = unknown, TVariables extends GraphQLVariables = GraphQLVariables>(
      document: string,
      requestOptions?: GraphQLRequestOptions<TVariables>,
    ): Promise<TData> {
      return execute<TData, TVariables>(document, requestOptions);
    },
  };
}
