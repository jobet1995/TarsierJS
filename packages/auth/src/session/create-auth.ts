// Authentication controller placeholder.
// TODO(Phase 5): implement login/session/logout with session expiry, hashing
// helpers, secure cookie helpers for @tarsier/server, and CSRF protection.
import type { Auth, AuthOptions } from './session-types.js';

/**
 * Creates an authentication controller.
 *
 * @throws Error until the Phase 5 auth layer is implemented.
 */
export function createAuth(options: AuthOptions): Auth {
  void options;
  throw new Error('@tarsier/auth: createAuth() is not implemented yet.');
}
