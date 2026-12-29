// @vitest-environment node
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAuth, defineOAuthProvider } from '../src/index.js';
import type { OAuthFetch, PasswordHasher, Session, SessionStore } from '../src/index.js';

interface MemoryStore {
  readonly store: SessionStore;
  readonly sessions: Map<string, Session>;
  readonly destroyed: string[];
}

function createMemoryStore(ttlMs = 60_000): MemoryStore {
  let nextId = 1;
  const sessions = new Map<string, Session>();
  const destroyed: string[] = [];
  const store: SessionStore = {
    async get(id: string): Promise<Session | null> {
      return sessions.get(id) ?? null;
    },
    async create(userId: string): Promise<Session> {
      const id = `session-${nextId}`;
      nextId += 1;
      const session: Session = { id, userId, expiresAt: Date.now() + ttlMs };
      sessions.set(id, session);
      return session;
    },
    async destroy(id: string): Promise<void> {
      destroyed.push(id);
      sessions.delete(id);
    },
  };
  return { store, sessions, destroyed };
}

const fakeHasher: PasswordHasher = {
  async hash(password: string): Promise<string> {
    return `hashed:${password}`;
  },
  async verify(password: string, hash: string): Promise<boolean> {
    return hash === `hashed:${password}`;
  },
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('auth', () => {
  it('creates and looks up sessions through the configured session store', async () => {
    const memory = createMemoryStore();
    const auth = createAuth({ sessions: memory.store, hasher: fakeHasher });

    const session = await auth.login('user-1');
    expect(session.userId).toBe('user-1');
    expect(session.id).toBe('session-1');
    expect(memory.sessions.has(session.id)).toBe(true);

    await expect(auth.session(session.id)).resolves.toEqual(session);
    await expect(auth.session('missing-session')).resolves.toBeNull();
    await expect(auth.session(undefined)).resolves.toBeNull();
  });

  it('destroys sessions on logout and rejects expired sessions', async () => {
    const memory = createMemoryStore();
    const auth = createAuth({ sessions: memory.store, hasher: fakeHasher });

    const session = await auth.login('user-1');
    await auth.logout(session.id);
    expect(memory.destroyed).toContain(session.id);
    await expect(auth.session(session.id)).resolves.toBeNull();

    const expiring = createMemoryStore(-1);
    const expiringAuth = createAuth({ sessions: expiring.store, hasher: fakeHasher });
    const expired = await expiringAuth.login('user-2');
    await expect(expiringAuth.session(expired.id)).resolves.toBeNull();
    expect(expiring.destroyed).toContain(expired.id);

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
    const timed = createMemoryStore(60 * 60 * 1000);
    const timedAuth = createAuth({
      sessions: timed.store,
      hasher: fakeHasher,
      sessionMaxAgeSeconds: 10,
    });
    const timedSession = await timedAuth.login('user-3');
    await expect(timedAuth.session(timedSession.id)).resolves.toEqual(timedSession);
    vi.advanceTimersByTime(11_000);
    await expect(timedAuth.session(timedSession.id)).resolves.toBeNull();
    expect(timed.destroyed).toContain(timedSession.id);
  });

  it('hashes and verifies passwords with the configured hasher', async () => {
    const memory = createMemoryStore();
    const auth = createAuth({ sessions: memory.store, hasher: fakeHasher });

    const hash = await auth.hashPassword('correct horse');
    expect(hash).toBe('hashed:correct horse');
    await expect(auth.verifyPassword('correct horse', hash)).resolves.toBe(true);
    await expect(auth.verifyPassword('wrong password', hash)).resolves.toBe(false);
  });

  it('provides a secure default password hasher when none is configured', async () => {
    const memory = createMemoryStore();
    const auth = createAuth({ sessions: memory.store });

    const hash = await auth.hashPassword('s3cret-password');
    expect(hash).not.toContain('s3cret-password');
    expect(hash.startsWith('pbkdf2-sha256$')).toBe(true);
    await expect(auth.verifyPassword('s3cret-password', hash)).resolves.toBe(true);
    await expect(auth.verifyPassword('different', hash)).resolves.toBe(false);
    await expect(auth.verifyPassword('s3cret-password', 'malformed')).resolves.toBe(false);
  });

  it('builds OAuth authorization URLs with state and PKCE parameters', () => {
    const provider = defineOAuthProvider({
      id: 'github',
      authorizationUrl: 'https://github.com/login/oauth/authorize',
      tokenUrl: 'https://github.com/login/oauth/access_token',
      clientId: 'client-id',
      redirectUri: 'https://example.com/auth/callback',
      scopes: ['read:user', 'user:email'],
    });

    expect(provider.id).toBe('github');
    const url = new URL(provider.createAuthorizationUrl('state-123'));
    expect(`${url.origin}${url.pathname}`).toBe('https://github.com/login/oauth/authorize');
    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('client_id')).toBe('client-id');
    expect(url.searchParams.get('redirect_uri')).toBe('https://example.com/auth/callback');
    expect(url.searchParams.get('scope')).toBe('read:user user:email');
    expect(url.searchParams.get('state')).toBe('state-123');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);

    const second = new URL(provider.createAuthorizationUrl('state-456'));
    expect(second.searchParams.get('state')).toBe('state-456');
    expect(second.searchParams.get('code_challenge')).not.toBe(
      url.searchParams.get('code_challenge'),
    );
  });

  it('exchanges OAuth authorization codes for tokens', async () => {
    const fetchMock = vi.fn<OAuthFetch>(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'access-123',
        id_token: 'id-123',
        refresh_token: 'refresh-123',
        expires_in: 3600,
        token_type: 'bearer',
      }),
    }));

    const provider = defineOAuthProvider({
      id: 'github',
      authorizationUrl: 'https://github.com/login/oauth/authorize',
      tokenUrl: 'https://github.com/login/oauth/access_token',
      clientId: 'client-id',
      clientSecret: 'client-secret',
      redirectUri: 'https://example.com/auth/callback',
      scopes: ['read:user'],
      fetch: fetchMock,
    });

    const authorizationUrl = new URL(provider.createAuthorizationUrl('state-123'));
    const challenge = authorizationUrl.searchParams.get('code_challenge');
    const tokens = await provider.exchangeCode('auth-code');

    expect(tokens).toEqual({
      accessToken: 'access-123',
      idToken: 'id-123',
      refreshToken: 'refresh-123',
      expiresInSeconds: 3600,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://github.com/login/oauth/access_token');
    expect(init?.method).toBe('POST');
    expect(init?.headers?.['content-type']).toBe('application/x-www-form-urlencoded');

    const body = new URLSearchParams(init?.body ?? '');
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(body.get('code')).toBe('auth-code');
    expect(body.get('redirect_uri')).toBe('https://example.com/auth/callback');
    expect(body.get('client_id')).toBe('client-id');
    expect(body.get('client_secret')).toBe('client-secret');
    const verifier = body.get('code_verifier');
    expect(verifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const expectedChallenge = createHash('sha256')
      .update(verifier ?? '')
      .digest('base64url');
    expect(challenge).toBe(expectedChallenge);
  });

  it('uses global fetch when no fetch implementation is injected and reports OAuth errors', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ error: 'invalid_grant' }),
      json: async () => ({ error: 'invalid_grant' }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    const provider = defineOAuthProvider({
      id: 'github',
      authorizationUrl: 'https://github.com/login/oauth/authorize',
      tokenUrl: 'https://github.com/login/oauth/access_token',
      clientId: 'client-id',
      redirectUri: 'https://example.com/auth/callback',
    });
    provider.createAuthorizationUrl('state');

    await expect(provider.exchangeCode('bad-code')).rejects.toThrow(
      /token exchange failed.*400.*invalid_grant/is,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const errorPayloadProvider = defineOAuthProvider({
      id: 'provider',
      authorizationUrl: 'https://example.com/authorize',
      tokenUrl: 'https://example.com/token',
      clientId: 'client-id',
      redirectUri: 'https://example.com/callback',
      fetch: async () => ({
        ok: true,
        status: 200,
        json: async () => ({ error: 'access_denied', error_description: 'User denied access' }),
      }),
    });
    await expect(errorPayloadProvider.exchangeCode('code')).rejects.toThrow(
      /access_denied.*User denied access/i,
    );

    const networkFailureProvider = defineOAuthProvider({
      id: 'provider',
      authorizationUrl: 'https://example.com/authorize',
      tokenUrl: 'https://example.com/token',
      clientId: 'client-id',
      redirectUri: 'https://example.com/callback',
      fetch: async () => {
        throw new Error('network down');
      },
    });
    await expect(networkFailureProvider.exchangeCode('code')).rejects.toThrow(/network down/i);
  });
});
