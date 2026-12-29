# @tarsier/auth

> Sessions, password hashing, and OAuth providers for Tarsier.js applications.

**Status:** scaffolding only (Phase 5 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `session/` — `createAuth` plus `Session`, `SessionStore`, `PasswordHasher`, `AuthOptions`, and
  `Auth` types
- `oauth/` — `defineOAuthProvider` plus `OAuthProviderOptions`, `OAuthProvider`, and `OAuthTokens`
  types

```ts
import { createAuth, defineOAuthProvider } from '@tarsier/auth';

// Planned usage — every function currently throws "not implemented".
const auth = createAuth({ sessions: mySessionStore });

const github = defineOAuthProvider({
  id: 'github',
  authorizationUrl: 'https://github.com/login/oauth/authorize',
  tokenUrl: 'https://github.com/login/oauth/access_token',
  clientId: '...',
  redirectUri: 'https://example.com/auth/callback',
  scopes: ['read:user'],
});
```

## Existing behaviour

| Export                | Kind     | Current state        |
| --------------------- | -------- | -------------------- |
| `createAuth`          | function | Placeholder (throws) |
| `defineOAuthProvider` | function | Placeholder (throws) |

## Design notes

- Storage is injected through `SessionStore`, so the package does not bundle a database driver.
- Password hashing is injected through `PasswordHasher`; the default hasher, CSRF helpers, and
  cookie integration with `@tarsier/server` middleware are planned for implementation.
- Platform-neutral: no `DOM` or Node types in the package project.
- OAuth helpers are planned to support PKCE, state, and nonce validation.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
