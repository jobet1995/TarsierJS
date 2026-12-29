# @tarsier/config

> Typed, validated environment configuration with public/private key boundaries for Tarsier.js.

**Status:** scaffolding only (Phase 5 priority). `defineConfig()` is a typed placeholder that throws
a "not implemented" error.

```ts
import { defineConfig } from '@tarsier/config';

// Planned usage — currently throws "not implemented".
const config = defineConfig({
  publicPrefix: 'PUBLIC_',
  parse: (env) => ({
    databaseUrl: env['DATABASE_URL'] ?? '',
    apiBaseUrl: env['PUBLIC_API_URL'] ?? '/api',
  }),
});

config.get(); // validated, typed values
config.getPublic(); // only PUBLIC_* keys, safe for browser bundles
```

## Existing behaviour

| Export         | Kind     | Current state        |
| -------------- | -------- | -------------------- |
| `defineConfig` | function | Placeholder (throws) |

`ConfigDefinition`, `EnvRecord`, and `RuntimeConfig` types are exported from the package root.

## Design notes

- Configuration is **code**: validation lives in a typed `parse` function instead of implicit env
  lookups scattered across the codebase.
- Only keys behind `publicPrefix` will be exposed to browser bundles; build-time injection will
  integrate with the `@tarsier/compiler` Vite plugin.
- The package is platform-neutral (no `DOM` or Node types); it never reads `process.env` directly.
  Callers pass the environment record in.
- Planned integration: `@tarsier/server`, `@tarsier/auth`, and `@tarsier/data` consume validated
  configuration through explicit arguments rather than global env reads.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet.
