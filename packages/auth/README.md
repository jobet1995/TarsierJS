# @jobet1995/auth

> Sessions, password hashing, and OAuth 2.0 / PKCE helpers for Tarsier.js applications.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export                | Description                                                                |
| --------------------- | -------------------------------------------------------------------------- |
| `createAuth`          | Creates a session controller bound to an injected `SessionStore`           |
| `defineOAuthProvider` | Builds OAuth authorization URLs with state + PKCE S256 and exchanges codes |

Types: `Auth`, `AuthOptions`, `Session`, `SessionStore`, `PasswordHasher`, `OAuthProvider`,
`OAuthProviderOptions`, `OAuthTokens`, `OAuthFetch`, `OAuthFetchResponse`.

## Usage

```ts
import { createAuth, defineOAuthProvider } from '@jobet1995/auth';

const auth = createAuth({
  sessions: {
    async create(userId) {
      return { id: crypto.randomUUID(), userId, expiresAt: Date.now() + 86_400_000 };
    },
    async get(id) {
      // Load from your database or cache.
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
await auth.logout(session.id);
```

## Behaviour

- **Sessions:** `login(userId)` delegates to `SessionStore.create`; `session(id)` looks up the
  session, rejects and destroys expired sessions (`expiresAt` is a Unix millisecond timestamp), and
  returns `null` for missing/expired ids; `logout(id)` destroys the session. If
  `sessionMaxAgeSeconds` is set, sessions issued by this controller also expire after that lifetime.
- **Passwords:** `hashPassword`/`verifyPassword` delegate to the injected `PasswordHasher`. The
  default hasher uses platform-neutral Web Crypto PBKDF2-SHA256 (100,000 iterations, random 16-byte
  salt, 32-byte derived key) and encodes `pbkdf2-sha256$<iterations>$<salt>$<hash>`. Throws when
  Web Crypto is unavailable — inject a hasher for Node `scrypt`/argon2/bcrypt if needed.
- **OAuth:** `defineOAuthProvider` creates a provider that builds authorization URLs with
  `response_type=code`, `client_id`, `redirect_uri`, optional `scope`, `state`, and PKCE S256
  parameters (`code_challenge`, `code_challenge_method=S256`). `exchangeCode(code)` POSTs an
  `application/x-www-form-urlencoded` request to `tokenUrl` using the injected `fetch` (or
  `globalThis.fetch`), including the pending `code_verifier`, and maps standard token response fields
  to `OAuthTokens`. Token endpoint errors include the provider id and HTTP status/error detail.
- **Storage is injected:** no database driver or cookie/CSRF middleware is bundled. Compose cookie
  and CSRF helpers as middleware around `@jobet1995/server` handlers. Multiple OAuth providers each
  keep their own pending verifier stack.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies.
