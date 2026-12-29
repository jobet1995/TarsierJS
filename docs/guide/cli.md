---
title: CLI & project commands
---

# CLI & project commands

`@jobet1995/cli` provides one unified command to scaffold and start a project, plus commands for
explicit scaffolding, development, builds, previews, diagnostics, and code generation.

In a built repository checkout, the executable is `packages/cli/dist/cli.js`. Once packages are
published it is installed as the `tarsier` binary (`npx tarsier`, `pnpm exec tarsier`, `yarn tarsier`,
`bun run tarsier`).

```sh
# From a built repository checkout
node packages/cli/dist/cli.js <command> [options]

# After installation (published package)
tarsier <command> [options]
```

## `tarsier start <project>`

The unique start command scaffolds a project when needed and starts it with Vite:

```sh
tarsier start my-app
```

Behavior:

- **Missing or empty directory** — generates the full project folder structure and default
  starter files from the selected template (default `basic`), then starts the Vite dev server.
- **Existing project directory** (contains `package.json`) — starts the project without
  overwriting any files.
- **Non-empty non-project directory** — stops with an error explaining that the directory is not a
  Tarsier.js project; pass `--force` to overwrite it.
- **Existing file with the same name** — stops with an error.
- **Vite options** — `--host`, `--port`, `--open`, `--mode`, and `--base` are forwarded to the dev
  server.

```sh
tarsier start my-app --template router --port 5173
tarsier start ./apps/blog --template minimal
```

Options:

| Option                  | Description                                                           |
| ----------------------- | --------------------------------------------------------------------- |
| `-t, --template <name>` | Template for a new project: `basic` (default), `minimal`, or `router` |
| `-f, --force`           | Overwrite a non-empty target directory when scaffolding               |
| `--host <host>`         | Hostname to listen on                                                 |
| `-p, --port <port>`     | Port to listen on (integer 1–65535)                                   |
| `-o, --open`            | Open the app in the default browser                                   |
| `--mode <mode>`         | Vite mode (default: `development`)                                    |
| `--base <path>`         | Public base path                                                      |
| `-h, --help`            | Show help                                                             |

## Generated folder structure

`tarsier start` (for new targets) and `tarsier create` generate the same complete structure:

```text
my-app/
├── public/
│   └── favicon.svg
├── src/
│   ├── app.trx
│   ├── main.trx
│   ├── styles.css
│   ├── components/         # Counter.trs (basic), NavBar.trs (router), or .gitkeep (minimal)
│   └── routes/             # HomePage.trs + AboutPage.trs (router), or .gitkeep (basic/minimal)
├── index.html
├── package.json
├── tarsier.config.trc
├── tsconfig.json
├── vite.config.ts
└── .gitignore
```

### Templates

| Template  | Dependencies added       | Contents                                                                                              |
| --------- | ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `basic`   | `@jobet1995/reactivity`  | `App` renders the reactive `src/components/Counter.trs` component with scoped styles                  |
| `minimal` | none beyond core/runtime | Simple `App` shell with `.gitkeep` placeholders in `src/components/` and `src/routes/`                |
| `router`  | `@jobet1995/router`      | Wires `createRouter`, `defineRoutes`, `RouterView`, `NavBar.trs`, `HomePage.trs`, and `AboutPage.trs` |

Every generated `package.json` includes:

| Script      | Command                         | Purpose                              |
| ----------- | ------------------------------- | ------------------------------------ |
| `start`     | `tarsier start .`               | Start the existing project with Vite |
| `dev`       | `tarsier dev`                   | Start the Vite dev server            |
| `build`     | `tarsier build`                 | Production build                     |
| `preview`   | `tarsier preview`               | Preview the production build         |
| `check`     | `tarsier check`                 | Compiler diagnostics                 |
| `typecheck` | `tsc -p tsconfig.json --noEmit` | TypeScript checks                    |

`tarsier start .` recognizes the existing project in the current directory and starts it without
overwriting files, so `npm start` inside a generated project uses the same command.

## All commands

| Command                          | Description                                                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `tarsier start <project>`        | Scaffold a project if missing/empty, or start an existing project, with Vite                                                 |
| `tarsier create <directory>`     | Scaffold a project without starting a server (`-t/--template`, `--name`, `-f/--force`)                                       |
| `tarsier dev [directory]`        | Start the Vite development server (`--host`, `-p/--port`, `-o/--open`, `--mode`, `--base`)                                   |
| `tarsier build [directory]`      | Build for production with Vite (`--mode`, `--outDir`, `--base`)                                                              |
| `tarsier preview [directory]`    | Preview the production build (`--host`, `-p/--port`, `-o/--open`, `--base`)                                                  |
| `tarsier check [directory]`      | Parse `.ts`/`.tsx`/`.trs`/`.trx`/`.trc` files and report compiler diagnostics (`--json` for JSON output)                     |
| `tarsier generate <type> <name>` | Generate a `.trs` component (`src/components`) or route page (`src/routes`) with optional `-d/--dir`, `--name`, `-f/--force` |

`check` skips `node_modules`, `dist`, `.git`, `.vite`, `coverage`, `.turbo`, and `.next`, reports
structured errors for syntax and `.trs` problems (missing default export, `@style` indentation,
etc.), and exits non-zero when errors are found. Generated route names use PascalCase and end in
`Page` unless they already end in `Route` or `Page`.

## Repository and workspace shortcuts

From the framework repository root:

```sh
npm install
npm start          # builds packages, regenerates default-app/ (basic), and starts it with Vite
```

Root `npm start` runs `scripts/start.mjs`: it generates a fresh project in `default-app/` using the
same generator (with `--force`) on every run, then starts Vite. It is gitignored; set the
`TARSIER_TEMPLATE` environment variable to `minimal` or `router` to generate another template. Vite
flags pass through after `--` (`npm start -- --port 3000`).

To start a bundled example after building packages once:

```sh
npm start --workspace @tarsier-examples/cms
```

Each example also has `start` and `dev` scripts that run Vite directly.

## Notes

- Commands configure Vite through `@jobet1995/compiler/vite`. `tarsier create` and `tarsier start`
  scaffold `tarsier.config.trc`, and `tarsier check` parses `.trc` syntax, but commands do not load
  `.trc` configuration directly yet — that remains planned.
- `dev`, `build`, and `preview` dynamically load `vite` and `@jobet1995/compiler/vite` with clear
  errors when the required packages are not installed.
- See the [CLI API](/api/cli) for programmatic exports and [`@jobet1995/cli` README](https://github.com/jobet1995/tarsierjs/tree/master/packages/cli)
  for the package overview.
