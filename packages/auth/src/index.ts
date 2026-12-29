// Public entry point for @tarsier/auth.
//
// Phase 5 priority: implement sessions, password hashing, and OAuth providers.
// Every runtime export below is a placeholder that throws a "not implemented"
// error.
export { createAuth } from './session/create-auth.js';
export { defineOAuthProvider } from './oauth/define-oauth-provider.js';
export type * from './types/index.js';
