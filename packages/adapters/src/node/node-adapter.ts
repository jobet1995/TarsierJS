// Node.js HTTP adapter.
import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'node:http';
import type {
  ApiRequest,
  ApiResponse,
  HeaderMap,
  HttpMethod,
  TarsierServer,
} from '@tarsierjs/server';
import {
  hasHeader,
  isNullBodyStatus,
  normalizeStatus,
  serializeResponseBody,
} from '../shared/response-body.js';

/** Node.js HTTP handler bound to a Tarsier server. */
export type NodeHttpHandler = (request: IncomingMessage, response: ServerResponse) => Promise<void>;

function normalizeNodeHeaders(headers: IncomingHttpHeaders): HeaderMap {
  const result: Record<string, string> = {};
  for (const [name, value] of Object.entries(headers)) {
    if (value === undefined) continue;
    result[name.toLowerCase()] = Array.isArray(value) ? value.join(', ') : value;
  }
  return result;
}

function decodeQueryComponent(value: string): string {
  const withSpaces = value.replace(/\+/g, ' ');
  try {
    return decodeURIComponent(withSpaces);
  } catch {
    return withSpaces;
  }
}

function parseQueryString(search: string): Readonly<Record<string, string>> {
  const query: Record<string, string> = {};
  if (search.length === 0) return query;
  for (const part of search.split('&')) {
    if (part.length === 0) continue;
    const equalsIndex = part.indexOf('=');
    const rawName = equalsIndex >= 0 ? part.slice(0, equalsIndex) : part;
    const rawValue = equalsIndex >= 0 ? part.slice(equalsIndex + 1) : '';
    const name = decodeQueryComponent(rawName);
    if (name.length === 0) continue;
    query[name] = decodeQueryComponent(rawValue);
  }
  return query;
}

function parseRequestUrl(rawUrl: string | undefined): {
  readonly path: string;
  readonly query: Readonly<Record<string, string>>;
} {
  let target = rawUrl !== undefined && rawUrl.length > 0 ? rawUrl : '/';
  const hashIndex = target.indexOf('#');
  if (hashIndex >= 0) target = target.slice(0, hashIndex);

  const schemeIndex = target.indexOf('://');
  if (schemeIndex >= 0) {
    const authorityStart = schemeIndex + 3;
    const slashIndex = target.indexOf('/', authorityStart);
    const queryFromScheme = target.indexOf('?', authorityStart);
    if (slashIndex >= 0 && (queryFromScheme < 0 || slashIndex < queryFromScheme)) {
      target = target.slice(slashIndex);
    } else if (queryFromScheme >= 0) {
      target = target.slice(queryFromScheme);
    } else {
      target = '/';
    }
  }

  const queryIndex = target.indexOf('?');
  const rawPath = queryIndex >= 0 ? target.slice(0, queryIndex) : target;
  const search = queryIndex >= 0 ? target.slice(queryIndex + 1) : '';
  const path = rawPath.length > 0 ? rawPath : '/';
  return { path, query: parseQueryString(search) };
}

function headerAsString(value: string | string[] | undefined): string {
  if (value === undefined) return '';
  return Array.isArray(value) ? (value[0] ?? '') : value;
}

function parseFormBody(raw: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (raw.length === 0) return params;
  for (const part of raw.split('&')) {
    if (part.length === 0) continue;
    const equalsIndex = part.indexOf('=');
    const rawName = equalsIndex >= 0 ? part.slice(0, equalsIndex) : part;
    const rawValue = equalsIndex >= 0 ? part.slice(equalsIndex + 1) : '';
    const name = decodeQueryComponent(rawName);
    if (name.length === 0) continue;
    params[name] = decodeQueryComponent(rawValue);
  }
  return params;
}

function parseRequestBody(raw: string, contentTypeHeader: string): unknown {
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

function readRequestBody(request: IncomingMessage): Promise<string> {
  if (request.readableEnded === true) return Promise.resolve('');

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let settled = false;

    const onData = (chunk: unknown): void => {
      if (typeof chunk === 'string') {
        chunks.push(Buffer.from(chunk));
      } else if (chunk instanceof Uint8Array) {
        chunks.push(Buffer.from(chunk));
      } else if (chunk !== undefined && chunk !== null) {
        chunks.push(Buffer.from(String(chunk)));
      }
    };
    const onEnd = (): void => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    };
    const onError = (error: Error): void => {
      if (settled) return;
      settled = true;
      reject(error);
    };
    const onAborted = (): void => {
      if (settled) return;
      settled = true;
      reject(new Error('Request aborted.'));
    };

    if (typeof request.on !== 'function') {
      resolve('');
      return;
    }

    request.on('data', onData);
    request.on('end', onEnd);
    request.on('error', onError);
    request.on('aborted', onAborted);
  });
}

async function toApiRequest(
  request: IncomingMessage,
  method: HttpMethod,
  rawBody: string,
): Promise<ApiRequest> {
  const headers = normalizeNodeHeaders(request.headers ?? {});
  const { path, query } = parseRequestUrl(request.url);
  const contentType = headerAsString(request.headers?.['content-type']);
  const body = parseRequestBody(rawBody, contentType);
  return { method, path, query, headers, body };
}

function writeServerResponse(response: ServerResponse, apiResponse: ApiResponse): void {
  if (response.headersSent === true) return;

  const status = normalizeStatus(apiResponse.status);
  const serialized = isNullBodyStatus(status)
    ? { value: null, json: false }
    : serializeResponseBody(apiResponse.body);

  const headers: Record<string, string> = {};
  for (const [name, value] of Object.entries(apiResponse.headers ?? {})) {
    if (typeof value === 'string') headers[name] = value;
  }
  if (serialized.json && !hasHeader(headers, 'content-type')) {
    headers['content-type'] = 'application/json';
  }

  response.statusCode = status;
  for (const [name, value] of Object.entries(headers)) {
    response.setHeader(name, value);
  }
  const payload = serialized.value;
  if (payload === null) {
    response.end();
  } else if (typeof payload === 'string') {
    response.end(payload);
  } else {
    response.end(Buffer.from(payload));
  }
}

function writeErrorResponse(response: ServerResponse): void {
  if (response.headersSent === true) {
    if (response.writableEnded !== true) {
      try {
        response.end();
      } catch {
        // The response may already be closed; nothing else to do.
      }
    }
    return;
  }

  try {
    response.statusCode = 500;
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify({ error: 'Internal Server Error' }));
  } catch {
    try {
      response.end();
    } catch {
      // Ignore secondary failures while reporting the original error.
    }
  }
}

/**
 * Wraps a Tarsier server as a Node.js HTTP request handler.
 *
 * Incoming headers are normalized to lowercase, the URL is split into a path
 * and parsed query record, and request bodies are parsed as JSON or form data
 * when the content type indicates it (falling back to text). Server failures
 * are mapped to a JSON 500 response.
 */
export function toNodeHandler(server: TarsierServer): NodeHttpHandler {
  return async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    try {
      const method = (request.method ?? 'GET').toUpperCase() as HttpMethod;
      let rawBody = '';
      if (method !== 'GET' && method !== 'HEAD') {
        rawBody = await readRequestBody(request);
      }
      const apiRequest = await toApiRequest(request, method, rawBody);
      const apiResponse = await server.handle(apiRequest);
      writeServerResponse(response, apiResponse);
    } catch {
      writeErrorResponse(response);
    }
  };
}
