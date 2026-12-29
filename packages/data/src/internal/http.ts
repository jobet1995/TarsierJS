// Internal HTTP helpers shared by the REST and GraphQL clients.
import type { RequestCache } from '../cache/request-cache.js';
import type { FetchLike, FetchRequestInit, FetchResponse } from '../shared/fetch-types.js';

export interface ParsedFetchResponse {
  readonly status: number;
  readonly ok: boolean;
  readonly statusText: string;
  readonly rawText: string | undefined;
  readonly value: unknown;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function resolveFetch(provided: FetchLike | undefined): FetchLike {
  if (provided) return provided;
  const host = globalThis as unknown as {
    fetch?: (input: string, init?: FetchRequestInit) => Promise<FetchResponse>;
  };
  if (typeof host.fetch !== 'function') {
    throw new Error(
      '@tarsierjs/data: no fetch implementation available. Pass a `fetch` option or define globalThis.fetch.',
    );
  }
  return (input, init) => {
    const current = host.fetch;
    if (typeof current !== 'function') {
      throw new Error(
        '@tarsierjs/data: no fetch implementation available. Pass a `fetch` option or define globalThis.fetch.',
      );
    }
    return host.fetch!(input, init);
  };
}

export function mergeHeaders(
  ...sources: readonly (Readonly<Record<string, string>> | undefined)[]
): Record<string, string> {
  const byLowerName = new Map<string, { name: string; value: string }>();
  for (const source of sources) {
    if (!source) continue;
    for (const [name, value] of Object.entries(source)) {
      if (typeof value !== 'string') continue;
      byLowerName.set(name.toLowerCase(), { name, value });
    }
  }
  const result: Record<string, string> = {};
  for (const { name, value } of byLowerName.values()) {
    result[name] = value;
  }
  return result;
}

export function hasHeader(headers: Readonly<Record<string, string>>, name: string): boolean {
  const lower = name.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}

export function setHeaderIfMissing(
  headers: Record<string, string>,
  name: string,
  value: string,
): void {
  if (!hasHeader(headers, name)) headers[name] = value;
}

export function safeStringify(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === undefined) return '';
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

export function stableStringify(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const type = typeof value;
  if (type === 'string' || type === 'number' || type === 'boolean') {
    return JSON.stringify(value) ?? 'undefined';
  }
  if (type === 'undefined') return 'undefined';
  if (type === 'object') {
    const record = value as Readonly<Record<string, unknown>>;
    const keys = Object.keys(record).sort();
    return `{${keys
      .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(String(value)) ?? 'undefined';
}

export async function readFetchResponse(response: FetchResponse): Promise<ParsedFetchResponse> {
  const status = typeof response.status === 'number' ? response.status : 200;
  const ok = typeof response.ok === 'boolean' ? response.ok : status >= 200 && status < 300;
  const statusText = typeof response.statusText === 'string' ? response.statusText : '';
  const contentType =
    response.headers && typeof response.headers.get === 'function'
      ? response.headers.get('content-type')
      : null;

  let rawText: string | undefined;
  let value: unknown;

  if (typeof response.text === 'function') {
    rawText = await response.text();
    if (rawText.trim() === '') {
      value = undefined;
    } else {
      try {
        value = JSON.parse(rawText) as unknown;
      } catch (error) {
        if (contentType !== null && contentType.toLowerCase().includes('json')) {
          throw new Error(`@tarsierjs/data: failed to parse JSON response: ${errorMessage(error)}`);
        }
        value = rawText;
      }
    }
  } else if (typeof response.json === 'function') {
    if (status === 204 || status === 205 || status === 304) {
      value = undefined;
    } else {
      value = (await response.json()) as unknown;
    }
  } else {
    value = undefined;
  }

  return { status, ok, statusText, rawText, value };
}

export async function cachedRequest<TValue>(
  cache: RequestCache | undefined,
  key: string,
  loader: () => Promise<TValue>,
): Promise<TValue> {
  if (!cache) return loader();
  if (typeof cache.request === 'function') {
    return cache.request<TValue>(key, loader);
  }
  const existing = cache.get<TValue>(key);
  if (existing !== undefined) return existing;
  const value = await loader();
  cache.set(key, value);
  return value;
}
