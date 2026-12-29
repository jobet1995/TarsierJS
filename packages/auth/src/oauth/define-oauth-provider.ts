// OAuth provider helper placeholder.
// TODO(Phase 5): build authorization URLs safely, exchange codes with PKCE,
// verify state/nonce values, and validate id tokens.
import type { OAuthProvider, OAuthProviderOptions } from './oauth-types.js';

/**
 * Defines an OAuth provider.
 *
 * @throws Error until the Phase 5 auth layer is implemented.
 */
export function defineOAuthProvider(options: OAuthProviderOptions): OAuthProvider {
  void options;
  throw new Error('@tarsier/auth: defineOAuthProvider() is not implemented yet.');
}
