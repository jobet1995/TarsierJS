// Fetch API adapter (edge runtimes, serverless, service workers).
import type {
  ApiRequest,
  ApiResponse,
  HeaderMap,
  HttpMethod,
  TarsierServer,
} from '@tarsierjs/server';
import {
  isNullBodyStatus,
  normalizeStatus,
  serializeResponseBody,
} from '../shared/response-body.js';

/** Fetch-compatible handler bound to a Tarsier server. */
export type FetchHandler = (request: Request) => Promise<Response>;

function normalizeFetchHeaders(request: Request): HeaderMap {
  const headers: Record<string, string> = {};
  request.headers.forEach((value, name) => {
    headers[name.toLowerCase()] = value;
  });
  return headers;
}

function parseFetchQuery(url: URL): Readonly<Record<string, string>> {
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, name) => {
    query[name] = value;
  });
  return query;
}

function parseFormBody(raw: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (raw.length === 0) return params;
  for (const part of raw.split('&')) {
    if (part.length === 0) continue;
    const equalsIndex = part.indexOf('=');
    const rawName = equalsIndex >= 0 ? part.slice(0, equalsIndex) : part;
    const rawValue = equalsIndex >= 0 ? part.slice(equalsIndex + 1) : '';
    const decode = (value: string): string => {
      const withSpaces = value.replace(/\+/g, ' ');
      try {
        return decodeURIComponent(withSpaces);
      } catch {
        return withSpaces;
      }
    };
    const name = decode(rawName);
    if (name.length === 0) continue;
    params[name] = decode(rawValue);
  }
  return params;
}

function parseFetchBody(raw: string, contentTypeHeader: string): unknown {
  if (raw.length === 0) return undefined;
  const contentType = contentTypeHeader.toLowerCase();
  const isJson = contentType.includes('application/json') || contentType.includes('+json');
  if (isJson) {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      throw new Error('Invalid JSON request body.');
    }
  }
  if (contentType.includes('application/x-www-form-urlencoded')) {
    return parseFormBody(raw);
  }
  if (contentType.length === 0) {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return JSON.parse(raw) as unknown;
      } catch {
        return raw;
      }
    }
  }
  return raw;
}

async function toApiRequest(request: Request): Promise<ApiRequest> {
  const method = request.method.toUpperCase() as HttpMethod;
  const url = new URL(request.url);
  const headers = normalizeFetchHeaders(request);

  let rawBody = '';
  if (method !== 'GET' && method !== 'HEAD' && request.body !== null) {
    rawBody = await request.text();
  }
  const body = parseFetchBody(rawBody, headers['content-type'] ?? '');

  return {
    method,
    path: url.pathname.length > 0 ? url.pathname : '/',
    query: parseFetchQuery(url),
    headers,
    body,
  };
}

function buildFetchResponse(apiResponse: ApiResponse): Response {
  const status = normalizeStatus(apiResponse.status);
  const serialized = isNullBodyStatus(status)
    ? { value: null, json: false }
    : serializeResponseBody(apiResponse.body);

  const headers = new Headers();
  for (const [name, value] of Object.entries(apiResponse.headers ?? {})) {
    if (typeof value === 'string') headers.set(name, value);
  }
  if (serialized.json && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }

  return new Response(serialized.value, { status, headers });
}

/**
 * Wraps a Tarsier server as a Fetch API handler.
 *
 * The request URL is split into path and query parameters, headers are
 * normalized to lowercase, and JSON/form request bodies are parsed. Responses
 * merge headers case-insensitively, serialise JSON payloads, and map failures
 * to a JSON 500 response.
 */
export function toFetchHandler(server: TarsierServer): FetchHandler {
  return async (request: Request): Promise<Response> => {
    try {
      const apiRequest = await toApiRequest(request);
      const apiResponse = await server.handle(apiRequest);
      return buildFetchResponse(apiResponse);
    } catch {
      return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
        status: 500,
        headers: { 'content-type': 'application/json' },
      });
    }
  };
}
