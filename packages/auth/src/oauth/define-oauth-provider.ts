// OAuth 2.0 provider helper with state and PKCE (S256) support.
import { createCodeChallenge, createCodeVerifier } from './pkce.js';
import type {
  OAuthFetch,
  OAuthFetchResponse,
  OAuthProvider,
  OAuthProviderOptions,
  OAuthTokens,
} from './oauth-types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function appendQueryParams(
  baseUrl: string,
  params: readonly (readonly [string, string])[],
): string {
  const query = params
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
    .join('&');
  if (query.length === 0) return baseUrl;

  const hashIndex = baseUrl.indexOf('#');
  const withoutHash = hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;
  const hash = hashIndex >= 0 ? baseUrl.slice(hashIndex) : '';
  let separator: string;
  if (withoutHash.includes('?')) {
    separator = withoutHash.endsWith('?') || withoutHash.endsWith('&') ? '' : '&';
  } else {
    separator = '?';
  }
  return `${withoutHash}${separator}${query}${hash}`;
}

function encodeFormBody(params: readonly (readonly [string, string])[]): string {
  return params
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
    .join('&');
}

function resolveGlobalFetch(): OAuthFetch | undefined {
  const globalObject = globalThis as unknown as { fetch?: OAuthFetch };
  if (typeof globalObject.fetch !== 'function') return undefined;
  return (url, init) => globalObject.fetch!(url, init);
}

async function readErrorDetail(response: OAuthFetchResponse): Promise<string> {
  try {
    if (typeof response.text === 'function') {
      return await response.text();
    }
    const payload = await response.json();
    if (typeof payload === 'string') return payload;
    if (payload !== undefined && payload !== null) return JSON.stringify(payload);
    return '';
  } catch {
    return '';
  }
}

function optionalTokenString(
  payload: Record<string, unknown>,
  snake: string,
  camel: string,
): string | undefined {
  const snakeValue = payload[snake];
  if (typeof snakeValue === 'string' && snakeValue.length > 0) return snakeValue;
  const camelValue = payload[camel];
  if (typeof camelValue === 'string' && camelValue.length > 0) return camelValue;
  return undefined;
}

function parseExpiresIn(payload: Record<string, unknown>): number | undefined {
  const raw = payload.expires_in ?? payload.expiresInSeconds;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

/**
 * Defines an OAuth provider.
 *
 * `createAuthorizationUrl` appends `response_type`, `client_id`,
 * `redirect_uri`, optional `scope`, `state`, and PKCE S256 parameters
 * (`code_challenge` and `code_challenge_method=S256`). The generated code
 * verifier is retained for the next `exchangeCode` call. Token exchange posts
 * an `application/x-www-form-urlencoded` request to `tokenUrl` using the
 * injected `fetch` (or `globalThis.fetch`) and maps standard OAuth token
 * response fields to `OAuthTokens`.
 */
export function defineOAuthProvider(options: OAuthProviderOptions): OAuthProvider {
  const injectedFetch = options.fetch ?? options.fetchImpl;
  const pendingVerifiers: string[] = [];

  return {
    id: options.id,

    createAuthorizationUrl(state: string): string {
      const verifier = createCodeVerifier();
      pendingVerifiers.push(verifier);
      const challenge = createCodeChallenge(verifier);

      const params: (readonly [string, string])[] = [
        ['response_type', 'code'],
        ['client_id', options.clientId],
        ['redirect_uri', options.redirectUri],
      ];
      if (options.scopes !== undefined && options.scopes.length > 0) {
        params.push(['scope', options.scopes.join(' ')]);
      }
      params.push(
        ['state', state],
        ['code_challenge', challenge],
        ['code_challenge_method', 'S256'],
      );

      return appendQueryParams(options.authorizationUrl, params);
    },

    async exchangeCode(code: string): Promise<OAuthTokens> {
      const fetcher = injectedFetch ?? resolveGlobalFetch();
      if (fetcher === undefined) {
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}": no fetch implementation is available.`,
        );
      }

      const pendingVerifier = pendingVerifiers[pendingVerifiers.length - 1];
      const verifier = pendingVerifier ?? createCodeVerifier();
      const formParams: (readonly [string, string])[] = [
        ['grant_type', 'authorization_code'],
        ['code', code],
        ['redirect_uri', options.redirectUri],
        ['client_id', options.clientId],
      ];
      if (options.clientSecret !== undefined) {
        formParams.push(['client_secret', options.clientSecret]);
      }
      formParams.push(['code_verifier', verifier]);

      let response: OAuthFetchResponse;
      try {
        response = await fetcher(options.tokenUrl, {
          method: 'POST',
          headers: {
            'content-type': 'application/x-www-form-urlencoded',
            accept: 'application/json',
          },
          body: encodeFormBody(formParams),
        });
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}": ${reason}`,
          { cause: error },
        );
      }

      const succeeded =
        response.ok !== undefined
          ? response.ok
          : response.status === undefined
            ? true
            : response.status >= 200 && response.status < 300;
      if (!succeeded) {
        const detail = await readErrorDetail(response);
        const statusLabel = response.status !== undefined ? ` (${response.status})` : '';
        const suffix = detail.length > 0 ? `: ${detail}` : '.';
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}"${statusLabel}${suffix}`,
        );
      }

      let payload: unknown;
      try {
        payload = await response.json();
      } catch (error) {
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}": response was not valid JSON.`,
          { cause: error },
        );
      }
      if (!isRecord(payload)) {
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}": response was not a JSON object.`,
        );
      }
      if (typeof payload.error === 'string' && payload.error.length > 0) {
        const description =
          typeof payload.error_description === 'string' && payload.error_description.length > 0
            ? `: ${payload.error_description}`
            : '';
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}": ${payload.error}${description}`,
        );
      }

      const accessToken = optionalTokenString(payload, 'access_token', 'accessToken');
      if (accessToken === undefined) {
        throw new Error(
          `@tarsierjs/auth: OAuth token exchange failed for provider "${options.id}": response did not include an access token.`,
        );
      }

      const tokens: {
        accessToken: string;
        idToken?: string;
        refreshToken?: string;
        expiresInSeconds?: number;
      } = { accessToken };
      const idToken = optionalTokenString(payload, 'id_token', 'idToken');
      if (idToken !== undefined) tokens.idToken = idToken;
      const refreshToken = optionalTokenString(payload, 'refresh_token', 'refreshToken');
      if (refreshToken !== undefined) tokens.refreshToken = refreshToken;
      const expiresInSeconds = parseExpiresIn(payload);
      if (expiresInSeconds !== undefined) tokens.expiresInSeconds = expiresInSeconds;
      return tokens;
    },
  };
}
