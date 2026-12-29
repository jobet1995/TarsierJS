// GraphQL endpoint handler.
//
// Tarsier.js does not bundle a GraphQL parser or execution engine. The handler
// accepts either a callable schema/executor or an object exposing an
// `execute()` method, forwards the parsed HTTP operation to it, and returns its
// result as a JSON HTTP response. When the configured schema is not executable
// the handler responds with 501 Not Implemented.
import type { ApiRequest, ApiResponse, HeaderMap } from '../http/http-types.js';
import type { GraphQLHandler, GraphQLHandlerOptions } from './graphql-types.js';
import { markSkippedGraphQLResponse } from './graphql-skip.js';

const JSON_HEADERS: HeaderMap = { 'content-type': 'application/json' };

interface GraphQLOperation {
  readonly query: string;
  readonly variables: Readonly<Record<string, unknown>>;
  readonly operationName: string | undefined;
}

type ParseResult =
  | { readonly ok: true; readonly operation: GraphQLOperation }
  | { readonly ok: false; readonly message: string };

interface GraphQLExecutionInput {
  readonly query: string;
  readonly variables: Readonly<Record<string, unknown>>;
  readonly operationName: string | undefined;
  readonly context: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function jsonResponse(status: number, body: unknown): ApiResponse {
  return { status, headers: JSON_HEADERS, body };
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) return error.message;
  if (typeof error === 'string' && error.length > 0) return error;
  return 'GraphQL execution failed.';
}

function normalizePath(path: string): string {
  let value = path;
  const queryIndex = value.indexOf('?');
  if (queryIndex >= 0) value = value.slice(0, queryIndex);
  const hashIndex = value.indexOf('#');
  if (hashIndex >= 0) value = value.slice(0, hashIndex);
  if (!value.startsWith('/')) value = `/${value}`;
  if (value.length > 1 && value.endsWith('/')) {
    value = value.replace(/\/+$/, '');
    if (value.length === 0) return '/';
  }
  return value;
}

function parseVariables(value: unknown): Record<string, unknown> | string {
  if (value === undefined || value === null) return {};
  let parsed: unknown = value;
  if (typeof value === 'string') {
    if (value.trim().length === 0) return {};
    try {
      parsed = JSON.parse(value) as unknown;
    } catch {
      return 'GraphQL variables must be valid JSON.';
    }
  }
  if (!isRecord(parsed)) return 'GraphQL variables must be an object.';
  return { ...parsed };
}

function parseOperationName(value: unknown): string | undefined | null {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') return null;
  return value;
}

function parsePostOperation(body: unknown): ParseResult {
  let payload: unknown = body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload) as unknown;
    } catch {
      return { ok: false, message: 'GraphQL request body must be valid JSON.' };
    }
  }
  if (!isRecord(payload)) {
    return { ok: false, message: 'GraphQL request body must be a JSON object.' };
  }
  if (typeof payload.query !== 'string' || payload.query.trim().length === 0) {
    return { ok: false, message: 'GraphQL query is required.' };
  }
  const variables = parseVariables(payload.variables);
  if (typeof variables === 'string') {
    return { ok: false, message: variables };
  }
  const operationName = parseOperationName(payload.operationName);
  if (operationName === null) {
    return { ok: false, message: 'GraphQL operationName must be a string.' };
  }
  return {
    ok: true,
    operation: { query: payload.query, variables, operationName },
  };
}

function parseGetOperation(request: ApiRequest): ParseResult {
  const query = request.query.query;
  if (typeof query !== 'string' || query.trim().length === 0) {
    return { ok: false, message: 'GraphQL query is required.' };
  }
  const variables = parseVariables(request.query.variables);
  if (typeof variables === 'string') {
    return { ok: false, message: variables };
  }
  const operationName = parseOperationName(request.query.operationName);
  if (operationName === null) {
    return { ok: false, message: 'GraphQL operationName must be a string.' };
  }
  return { ok: true, operation: { query, variables, operationName } };
}

type Executor = (input: GraphQLExecutionInput) => unknown;

function resolveExecutor(schema: unknown): Executor | null {
  if (typeof schema === 'function') {
    const callable = schema as (input: GraphQLExecutionInput) => unknown;
    return (input) => callable(input);
  }
  if (isRecord(schema)) {
    const candidate = schema as { execute?: unknown };
    if (typeof candidate.execute === 'function') {
      const execute = candidate.execute as (this: unknown, input: GraphQLExecutionInput) => unknown;
      return (input) => execute.call(schema, input);
    }
  }
  return null;
}

function createExecutionInput(
  operation: GraphQLOperation,
  context: unknown,
  request: ApiRequest,
  schema: unknown,
): GraphQLExecutionInput {
  const input: GraphQLExecutionInput = {
    query: operation.query,
    variables: operation.variables,
    operationName: operation.operationName,
    context,
  };
  // Standard GraphQL executor aliases, available to injected executors but not
  // enumerable so the canonical input shape stays predictable.
  Object.defineProperties(input, {
    source: { enumerable: false, value: operation.query },
    document: { enumerable: false, value: operation.query },
    variableValues: { enumerable: false, value: operation.variables },
    contextValue: { enumerable: false, value: context },
    request: { enumerable: false, value: request },
    schema: { enumerable: false, value: schema },
  });
  return input;
}

function isResponseLike(value: unknown): value is {
  readonly status: number;
  readonly headers: Record<string, unknown>;
  readonly body: unknown;
} {
  if (!isRecord(value)) return false;
  if (typeof value.status !== 'number') return false;
  if (!isRecord(value.headers)) return false;
  return Object.prototype.hasOwnProperty.call(value, 'body');
}

function normalizeHeaders(value: Record<string, unknown>): HeaderMap {
  const headers: Record<string, string> = {};
  for (const [name, headerValue] of Object.entries(value)) {
    if (typeof headerValue === 'string') headers[name] = headerValue;
  }
  return headers;
}

/**
 * Creates a GraphQL endpoint handler.
 *
 * The handler accepts `GET` and `POST` requests on the configured `path`
 * (default `"/graphql"`). `POST` bodies may be JSON objects or JSON strings
 * containing `query`, `variables`, and `operationName`; `GET` requests read the
 * equivalent query parameters. The configured schema may be a function or an
 * object with an `execute()` method. If no executable schema is provided the
 * handler responds with a descriptive 501 JSON error instead of attempting to
 * parse or execute GraphQL itself.
 */
export function createGraphQLHandler(options: GraphQLHandlerOptions): GraphQLHandler {
  const endpointPath = normalizePath(options.path ?? '/graphql');
  const successStatus = options.status ?? 200;

  return async (request: ApiRequest): Promise<ApiResponse> => {
    if (normalizePath(request.path) !== endpointPath) {
      return markSkippedGraphQLResponse(jsonResponse(404, { errors: [{ message: 'Not Found' }] }));
    }

    const method = request.method.toUpperCase();
    if (method !== 'GET' && method !== 'POST') {
      return {
        status: 405,
        headers: { ...JSON_HEADERS, allow: 'GET, POST' },
        body: { errors: [{ message: 'Method Not Allowed' }] },
      };
    }

    const parsed = method === 'GET' ? parseGetOperation(request) : parsePostOperation(request.body);
    if (!parsed.ok) {
      return jsonResponse(400, { errors: [{ message: parsed.message }] });
    }

    const executor = resolveExecutor(options.schema);
    if (executor === null) {
      return jsonResponse(501, {
        errors: [
          {
            message:
              '@tarsierjs/server: GraphQL execution is not implemented for this schema because it is not executable; provide a function or an object with an execute() method.',
          },
        ],
      });
    }

    try {
      const context = options.context ? await options.context(request) : undefined;
      const input = createExecutionInput(parsed.operation, context, request, options.schema);
      const result = await executor(input);
      if (isResponseLike(result)) {
        const headers = normalizeHeaders(result.headers);
        const hasContentType = Object.keys(headers).some(
          (name) => name.toLowerCase() === 'content-type',
        );
        return {
          status: result.status,
          headers: hasContentType ? headers : { ...headers, ...JSON_HEADERS },
          body: result.body,
        };
      }
      return jsonResponse(successStatus, result === undefined ? { data: null } : result);
    } catch (error) {
      return jsonResponse(500, { errors: [{ message: errorMessage(error) }] });
    }
  };
}
