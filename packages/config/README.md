# @tarsierjs/config

> Typed, validated environment configuration with explicit public/private boundaries.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

- `defineConfig<TConfig>(definition, env?)` — creates a typed runtime configuration handle.

Types: `EnvRecord`, `ConfigDefinition`, `RuntimeConfig`.

## Usage

```ts
import { defineConfig } from '@tarsierjs/config';

const config = defineConfig({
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
});

const runtime = config.get(process.env);
const browserSafe = config.getPublic(process.env);
// browserSafe contains only PUBLIC_* keys
```

## Behaviour

- **No implicit environment access:** the package never reads `process.env`. Pass a raw env record
  explicitly to `defineConfig(definition, env)` (or via a `definition.env` property), and/or to
  `get(env)` / `getPublic(env)`. Without an env record, the default parses an empty object; the
  default parse result is cached after first use.
- **Validation:** `parse(env)` receives the raw record and must return an object. Its errors
  propagate with their original message; non-`Error` throws are wrapped.
- **Public boundary:** `getPublic(env)` returns only parsed keys whose names start with
  `publicPrefix`. Without a configured prefix it exposes no keys. Combine with bundler defines or a
  server payload to keep private values off the client.
- Platform-neutral: no DOM or Node types.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

No runtime dependencies.
