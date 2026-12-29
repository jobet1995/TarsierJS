---
title: CLI API
---

# `@jobet1995/cli` API

Programmatic command entry points, project/template generators, and file-system utilities behind
the `tarsier` binary. See [CLI & project commands](/guide/cli) for command-line usage and the
generated project structure.

## Exports

| Export                                           | Description                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `runCli(argv, options?)`                         | Runs a CLI command; resolves to the process exit code (`0` success, `1` error) |
| `startCommand(args, cwd?)`                       | `tarsier start`: scaffold if needed and start Vite                             |
| `createCommand(args, cwd?)`                      | `tarsier create`: scaffold a project without starting                          |
| `devCommand(args, cwd?)`                         | `tarsier dev`: start the Vite development server                               |
| `buildCommand(args, cwd?)`                       | `tarsier build`: production build through Vite                                 |
| `previewCommand(args, cwd?)`                     | `tarsier preview`: serve the production build                                  |
| `checkCommand(args, cwd?)`                       | `tarsier check`: compiler diagnostics over project files                       |
| `generateCommand(args, cwd?)`                    | `tarsier generate`: create a component or route page                           |
| `generateProject(options)`                       | Scaffolds a project directory from a template                                  |
| `generateComponent(options)`                     | Writes a typed `.trs` component file                                           |
| `createLogger(scope)`                            | Creates the CLI logger (`info`, `success`, `warn`, `error`)                    |
| `ensureDirectory`, `pathExists`, `writeTextFile` | File-system helpers used by generators                                         |

## Types

- `RunCliOptions` — `{ cwd?: string }`.
- `ProjectTemplate` — `'basic' | 'minimal' | 'router'`.
- `ProjectGeneratorOptions` — `{ name, directory, template, force? }`.
- `ComponentGeneratorOptions` — `{ name, directory, force? }`.
- `Logger` — `{ info, success, warn, error }` methods.
- Command modules also export their option interfaces and prepared-project types internally.

## Programmatic usage

```ts
import { generateComponent, generateProject, runCli, startCommand } from '@jobet1995/cli';

// Dispatch exactly like the binary:
const exitCode = await runCli(['start', 'my-app', '--port', '5173']);

// Or prepare/start programmatically:
await generateProject({ name: 'my-app', directory: 'my-app', template: 'basic' });
await generateComponent({ name: 'Card', directory: 'my-app/src/components' });
await startCommand(['my-app', '--port', '5173']);
```

`runCli(argv, { cwd })` accepts arguments excluding the executable and script path, handles
`--help`/`--version`, dispatches to command handlers, logs errors, and returns an exit code instead
of terminating the process. Calling the command functions directly rejects with an `Error` on
failure.

## `startCommand` behavior

`startCommand(args, cwd?)` accepts `-t/--template`, `-f/--force`, `--host`, `-p/--port`, `-o/--open`,
`--mode`, `--base`, and `-h/--help`:

1. Validates the project name, template, port, and extra arguments.
2. If the project directory is missing or empty, generates the template (`basic` by default).
3. If the directory contains a `package.json` and `--force` is not set, starts it without
   overwriting. Non-empty directories without `package.json` are rejected unless `--force` is set.
4. Calls `devCommand` with the resolved project root and forwarded Vite options.

The internal `prepareStartProject` helper performs only the validation/generation step and resolves
to `{ root, projectName, created, template }`; it is exported from the command module for tests and
custom tooling but not re-exported from the package root.

## `generateProject` behavior

Writes the complete template tree (including `public/favicon.svg`, `src/styles.css`,
`src/components/`, `src/routes/`, configuration, and `.gitignore`):

- Rejects a target that is a file or a non-empty directory unless `force: true`; `force` removes the
  target directory before regenerating.
- Accepts an existing empty directory.
- Writes UTF-8 files, creating parent directories as needed.

## See also

- [CLI & project commands](/guide/cli)
- [File types](/guide/file-types)
- [Testing](/guide/testing)
