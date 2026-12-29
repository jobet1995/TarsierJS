// Public OAuth 2.0 / OpenID Connect provider types.

/** Minimal response shape expected from a fetch-compatible implementation. */
export interface OAuthFetchResponse {
  readonly ok?: boolean;
  readonly status?: number;
  json(): Promise<unknown>;
  text?(): Promise<string>;
}

/** Minimal fetch-compatible function used for OAuth token requests. */
export type OAuthFetch = (
  url: string,
  init?: {
    readonly method?: string;
    readonly headers?: Record<string, string>;
    readonly body?: string;
  },
) => Promise<OAuthFetchResponse>;

/** Configuration for one OAuth provider. */
export interface OAuthProviderOptions {
  /** Stable provider id (for example `"github"`). */
  readonly id: string;
  readonly authorizationUrl: string;
  readonly tokenUrl: string;
  readonly clientId: string;
  readonly clientSecret?: string;
  readonly redirectUri: string;
  readonly scopes?: readonly string[];
  /** Optional fetch implementation; defaults to `globalThis.fetch`. */
  readonly fetch?: OAuthFetch;
  /** Alias for `fetch`, useful when injecting a test double. */
  readonly fetchImpl?: OAuthFetch;
}

/** Tokens returned when exchanging an authorization code. */
export interface OAuthTokens {
  readonly accessToken: string;
  readonly idToken?: string;
  readonly refreshToken?: string;
  readonly expiresInSeconds?: number;
}

/** OAuth provider helper. */
export interface OAuthProvider {
  readonly id: string;
  /** Builds the authorization URL for a CSRF `state` value. */
  createAuthorizationUrl(state: string): string;
  /** Exchanges an authorization code for tokens. */
  exchangeCode(code: string): Promise<OAuthTokens>;
}
