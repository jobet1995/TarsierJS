// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createAuth, defineOAuthProvider } from '../src/index.js';
import type { SessionStore } from '../src/index.js';

const sessions: SessionStore = {
  get: () => Promise.resolve(null),
  create: () => Promise.resolve({ id: 'session-1', userId: 'user-1', expiresAt: 0 }),
  destroy: () => Promise.resolve(),
};

describe('auth', () => {
  it.todo('creates and looks up sessions through the configured session store');
  it.todo('destroys sessions on logout and rejects expired sessions');
  it.todo('hashes and verifies passwords with the configured hasher');
  it.todo('builds OAuth authorization URLs with state and PKCE parameters');
  it.todo('exchanges OAuth authorization codes for tokens');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createAuth({ sessions })).toThrowError(/createAuth\(\) is not implemented/i);
    expect(() =>
      defineOAuthProvider({
        id: 'github',
        authorizationUrl: 'https://github.com/login/oauth/authorize',
        tokenUrl: 'https://github.com/login/oauth/access_token',
        clientId: 'client-id',
        redirectUri: 'https://example.com/auth/callback',
      }),
    ).toThrowError(/defineOAuthProvider\(\) is not implemented/i);
  });
});
