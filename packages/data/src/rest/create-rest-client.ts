// Typed REST client implementation.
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
  HttpMethod,
  QueryParams,
  QueryValue,
  RestClient,
  RestClientOptions,
  RestMethodOptions,
  RestRequestOptions,
} from './rest-types.js';

/** Error thrown when a REST response has a non-success HTTP status. */
export class RestClientError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly url: string;
  readonly method: HttpMethod;

  constructor(
    message: string,
    details: {
      readonly status: number;
      readonly body: unknown;
      readonly url: string;
      readonly method: HttpMethod;
    },
  ) {
    super(message);
    this.name = 'RestClientError';
    this.status = details.status;
    this.body = details.body;
    this.url = details.url;
    this.method = details.method;
  }
}

function stringifyQuery(query: QueryParams | undefined): string {
  if (!query) return '';
  const parts: string[] = [];
  for (const [key, rawValue] of Object.entries(query)) {
    const values: readonly QueryValue[] = Array.isArray(rawValue)
      ? rawValue
      : [rawValue as QueryValue];
    for (const value of values) {
      if (value === null || value === undefined) continue;
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
  }
  return parts.join('&');
}

function buildUrl(baseUrl: string, path: string, query: QueryParams | undefined): string {
  const trimmedBase = baseUrl.replace(/\/+$/, '');
  let url: string;
  if (path === '') {
    url = trimmedBase;
  } else if (path.startsWith('?')) {
    url = `${trimmedBase}${path}`;
  } else {
    const relative = path.startsWith('/') ? path : `/${path}`;
    url = trimmedBase === '' ? relative : `${trimmedBase}${relative}`;
  }

  const queryString = stringifyQuery(query);
  if (queryString === '') return url;

  const hashIndex = url.indexOf('#');
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex);
  const separator = beforeHash.includes('?') ? '&' : '?';
  return `${beforeHash}${separator}${queryString}${hash}`;
}

function methodOptions(method: HttpMethod, options?: RestMethodOptions): RestRequestOptions {
  return {
    method,
    ...(options?.headers !== undefined ? { headers: options.headers } : {}),
    ...(options?.query !== undefined ? { query: options.query } : {}),
  };
}

/**
 * Creates a typed REST client.
 */
export function createRestClient(options: RestClientOptions): RestClient {
  const baseUrl = typeof options.baseUrl === 'string' ? options.baseUrl : '';
  const defaultHeaders = options.headers;
  const injectedFetch: FetchLike | undefined = options.fetch;
  const cache: RequestCache | undefined = options.cache;

  async function request<TResult = unknown>(
    path: string,
    requestOptions?: RestRequestOptions,
  ): Promise<TResult> {
    const method = String(requestOptions?.method ?? 'GET').toUpperCase() as HttpMethod;
    const url = buildUrl(baseUrl, path, requestOptions?.query);
    const headers = mergeHeaders(defaultHeaders, requestOptions?.headers);
    const body = requestOptions?.body;

    let bodyText: string | undefined;
    if (body !== undefined) {
      if (typeof body === 'string') {
        bodyText = body;
      } else {
        bodyText = JSON.stringify(body);
        if (bodyText !== undefined) setHeaderIfMissing(headers, 'Content-Type', 'application/json');
      }
    }

    const execute = async (): Promise<TResult> => {
      const fetchImpl = resolveFetch(injectedFetch);
      const init: FetchRequestInit = { method, headers };
      if (bodyText !== undefined) init.body = bodyText;

      const response = await fetchImpl(url, init);
      const parsed = await readFetchResponse(response);
      if (!parsed.ok) {
        const detail =
          parsed.rawText !== undefined && parsed.rawText !== ''
            ? parsed.rawText
            : safeStringify(parsed.value);
        const statusLabel = parsed.statusText !== '' ? ` ${parsed.statusText}` : '';
        const suffix = detail !== '' ? `: ${detail}` : '';
        throw new RestClientError(
          `REST request ${method} ${url} failed with status ${parsed.status}${statusLabel}${suffix}`,
          {
            status: parsed.status,
            body: parsed.value,
            url,
            method,
          },
        );
      }
      return parsed.value as TResult;
    };

    const cacheable = method === 'GET' && cache !== undefined && requestOptions?.body === undefined;
    if (cacheable) {
      const key = stableStringify(['rest', method, url, headers]);
      return cachedRequest<TResult>(cache, key, execute);
    }
    return execute();
  }

  return {
    request,
    get<TResult = unknown>(path: string, getOptions?: RestMethodOptions): Promise<TResult> {
      return request<TResult>(path, methodOptions('GET', getOptions));
    },
    post<TResult = unknown>(
      path: string,
      body?: unknown,
      postOptions?: RestMethodOptions,
    ): Promise<TResult> {
      return request<TResult>(path, {
        ...methodOptions('POST', postOptions),
        ...(body !== undefined ? { body } : {}),
      });
    },
    put<TResult = unknown>(
      path: string,
      body?: unknown,
      putOptions?: RestMethodOptions,
    ): Promise<TResult> {
      return request<TResult>(path, {
        ...methodOptions('PUT', putOptions),
        ...(body !== undefined ? { body } : {}),
      });
    },
    patch<TResult = unknown>(
      path: string,
      body?: unknown,
      patchOptions?: RestMethodOptions,
    ): Promise<TResult> {
      return request<TResult>(path, {
        ...methodOptions('PATCH', patchOptions),
        ...(body !== undefined ? { body } : {}),
      });
    },
    delete<TResult = unknown>(path: string, deleteOptions?: RestMethodOptions): Promise<TResult> {
      return request<TResult>(path, methodOptions('DELETE', deleteOptions));
    },
  };
}
