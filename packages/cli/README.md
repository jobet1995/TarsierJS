# @tarsier/cli

> Project scaffolding and development commands for Tarsier.js.

**Status:** scaffolding only (Phase 3 priority). The `tarsier` binary exists so the package layout
is complete, but every command reports a "not implemented" error and exits with code 1. No project
is scaffolded and no dev server is started.

## Responsibility

- `commands/` — `create`, `dev`, `build`, `preview`, `check`, `generate`
- `generators/` — project and component generators
- `templates/` — `basic`, `minimal`, and `router` project templates (empty placeholders)
- `utilities/` — logger and file-system helpers
- `cli.ts` — executable entry point (`bin.tarsier` → `dist/cli.js`)

## Current behaviour

```sh
node packages/cli/dist/cli.js --help
# @tarsier/cli: the CLI is not implemented yet.   (exit code 1)
```

`src/cli.ts` calls `runCli()` from `src/index.ts`; `runCli` is a placeholder that throws, so the
binary never claims success. Command modules export typed placeholders as well.

## Templates

`src/templates/basic`, `src/templates/minimal`, and `src/templates/router` currently contain only
`.gitkeep` files. They will hold real project templates once the foundation packages can run.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- No runtime dependencies yet. Development/build tooling will be added when commands are
  implemented.
- Dev-only tooling (`vite`, `@tarsier/compiler`) and `@tarsier/core`, `@tarsier/reactivity`,
  `@tarsier/runtime-dom` will be wired in when `create`, `dev`, and `build` are implemented.
