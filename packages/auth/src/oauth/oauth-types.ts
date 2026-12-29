// Public OAuth 2.0 / OpenID Connect provider types.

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
