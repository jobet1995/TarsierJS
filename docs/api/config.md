---
title: Config API
---

# `@jobet1995/config` API

Typed, validated environment configuration with an explicit public/private boundary and no ambient
`process.env` access.

## Exports

| Export                           | Kind     | Description                                  |
| -------------------------------- | -------- | -------------------------------------------- |
| `defineConfig(definition, env?)` | function | Creates a typed runtime configuration handle |

## Types

- `EnvRecord` — `Readonly<Record<string, string | undefined>>`.
- `ConfigDefinition<TConfig>` — `{ publicPrefix?: string; parse(env: EnvRecord): TConfig }`.
- `RuntimeConfig<TConfig>` — `{ get(env?): TConfig; getPublic(env?): Partial<TConfig> }`.

## Usage

```ts
import { defineConfig } from '@jobet1995/config';

const config = defineConfig(
  {
    publicPrefix: 'PUBLIC_',
    parse(env) {
      const port = Number(env['PORT'] ?? '3000');
      if (!Number.isInteger(port) || port <= 0) {
        throw new Error(`PORT must be a positive integer, received "${env['PORT']}".`);
      }
      return {
        PORT: port,
        PUBLIC_API_URL: env['PUBLIC_API_URL'] ?? 'http://localhost:3000',
        DATABASE_URL: env['DATABASE_URL'] ?? '',
      };
    },
  },
  process.env,
);

const runtime = config.get();
const browserSafe = config.getPublic(process.env);
// browserSafe contains only PUBLIC_* keys
```

## Semantics

- **No implicit environment access:** the package never reads `process.env`. Supply raw environment
  records explicitly: pass `env` as the second argument to `defineConfig` (used as the default for
  `get()`/`getPublic()`), or pass a record directly to `get(env)` / `getPublic(env)`. Without any
  record, the default parses an empty object; the default parsed result is cached after first use.
- **Validation:** `parse(env)` receives the raw record and must return an object. Thrown `Error`
  values propagate with their original message; non-`Error` throws are wrapped with a
  `@jobet1995/config` prefix.
- **Public boundary:** `getPublic(env)` runs the same parser and returns only keys whose names
  start with `publicPrefix`. Without a configured prefix it returns `{}`. Combine the returned
  object with bundler defines or a server payload to keep private values out of client bundles.
- **Platform-neutral:** no DOM or Node types; works in browsers, Node, and edge runtimes.

## See also

- [Ecosystem modules](/advanced/ecosystem)
- [Server API](/api/server)
