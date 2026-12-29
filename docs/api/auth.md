---
title: Auth API
---

# `@jobet1995/auth` API

Sessions, password hashing, and OAuth 2.0 / PKCE helpers with injected storage.

## Exports

| Export                         | Kind     | Description                                                          |
| ------------------------------ | -------- | -------------------------------------------------------------------- |
| `createAuth(options)`          | function | Session controller bound to an injected `SessionStore`               |
| `defineOAuthProvider(options)` | function | Builds authorization URLs with state + PKCE S256 and exchanges codes |

## Types

- `Session` — `{ id, userId, expiresAt }` (`expiresAt` is a Unix timestamp in milliseconds).
- `SessionStore` — `get(id)`, `create(userId)`, `destroy(id)` (promise-based).
- `PasswordHasher` — `hash(password)`, `verify(password, hash)`.
- `AuthOptions` — `{ sessions, hasher?, sessionMaxAgeSeconds? }`.
- `Auth` — `login(userId)`, `session(sessionId | undefined)`, `logout(sessionId)`,
  `hashPassword(password)`, `verifyPassword(password, hash)`.
- `OAuthProviderOptions` — `{ id, authorizationUrl, tokenUrl, clientId, clientSecret?,
redirectUri, scopes?, fetch?, fetchImpl? }`.
- `OAuthProvider` — `{ id, createAuthorizationUrl(state), exchangeCode(code) }`.
- `OAuthTokens` — `{ accessToken, idToken?, refreshToken?, expiresInSeconds? }`.
- `OAuthFetch`, `OAuthFetchResponse` — minimal fetch contract used by token exchange.

## Usage

```ts
import { createAuth, defineOAuthProvider } from '@jobet1995/auth';

const auth = createAuth({
  sessions: {
    async create(userId) {
      return { id: crypto.randomUUID(), userId, expiresAt: Date.now() + 86_400_000 };
    },
    async get(id) {
      return (await loadSession(id)) ?? null;
    },
    async destroy(id) {
      await deleteSession(id);
    },
  },
  sessionMaxAgeSeconds: 60 * 60 * 24,
});

const session = await auth.login('user-1');
const active = await auth.session(session.id);
const hash = await auth.hashPassword('correct horse battery staple');

const github = defineOAuthProvider({
  id: 'github',
  authorizationUrl: 'https://github.com/login/oauth/authorize',
  tokenUrl: 'https://github.com/login/oauth/access_token',
  clientId: 'client-id',
  clientSecret: 'client-secret',
  redirectUri: 'https://app.example.com/auth/callback',
  scopes: ['read:user'],
});
const url = github.createAuthorizationUrl(csrfState);
const tokens = await github.exchangeCode(code);
```

## Semantics

- **Sessions:** `login()` delegates to `SessionStore.create`. `session(id)` returns `null` for
  missing/empty ids, rejects and destroys sessions whose `expiresAt` is at or before `Date.now()`,
  and also enforces `sessionMaxAgeSeconds` for sessions issued by that controller. `logout(id)`
  destroys the session. `Auth` stores no database driver; all persistence is injected through
  `SessionStore`.
- **Passwords:** `hashPassword`/`verifyPassword` delegate to the injected `PasswordHasher`. The
  default hasher uses Web Crypto PBKDF2-SHA256 (100,000 iterations, random 16-byte salt, 32-byte
  key) with the encoded format `pbkdf2-sha256$<iterations>$<saltHex>$<hashHex>`, validates iteration
  bounds, compares in constant time, and throws a clear error when `crypto.subtle` is unavailable.
  Inject `scrypt`, argon2, or bcrypt for host-specific needs.
- **OAuth:** `createAuthorizationUrl(state)` appends `response_type=code`, `client_id`,
  `redirect_uri`, optional `scope`, `state`, and PKCE `code_challenge` with
  `code_challenge_method=S256`, retaining the generated code verifier for the next
  `exchangeCode()` call on that provider. `exchangeCode(code)` POSTs
  `application/x-www-form-urlencoded` parameters (`grant_type=authorization_code`, `code`,
  `redirect_uri`, `client_id`, optional `client_secret`, `code_verifier`) to `tokenUrl` using the
  injected fetch or `globalThis.fetch`. Non-2xx responses, OAuth error payloads, invalid JSON, and
  missing access tokens throw errors including the provider id.
- **Platform-neutral:** uses Web Crypto and injectable/global fetch only; no DOM or Node type
  dependencies in public APIs.

## See also

- [Ecosystem modules](/advanced/ecosystem)
- [Server API](/api/server)
