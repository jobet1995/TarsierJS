// Programmatic API and command registry for @jobet1995/cli.
import { buildCommand } from './commands/build.js';
import { checkCommand } from './commands/check.js';
import { createCommand } from './commands/create.js';
import { devCommand } from './commands/dev.js';
import { generateCommand } from './commands/generate.js';
import { previewCommand } from './commands/preview.js';
import { startCommand } from './commands/start.js';
import { createLogger } from './utilities/logger.js';

export { createCommand } from './commands/create.js';
export { startCommand } from './commands/start.js';
export { devCommand } from './commands/dev.js';
export { buildCommand } from './commands/build.js';
export { previewCommand } from './commands/preview.js';
export { checkCommand } from './commands/check.js';
export { generateCommand } from './commands/generate.js';

export { generateComponent } from './generators/component-generator.js';
export type { ComponentGeneratorOptions } from './generators/component-generator.js';
export { generateProject } from './generators/project-generator.js';
export type { ProjectGeneratorOptions, ProjectTemplate } from './generators/project-generator.js';

export { ensureDirectory, pathExists, writeTextFile } from './utilities/file-system.js';
export { createLogger } from './utilities/logger.js';
export type { Logger } from './utilities/logger.js';

const CLI_VERSION = '0.1.0';

const USAGE = `Tarsier.js CLI

Usage:
  tarsier <command> [options]

Commands:
  start <project>         Scaffold a project if needed and start it with Vite
  create <directory>      Scaffold a new Tarsier.js project
  dev [directory]         Start the Vite development server
  build [directory]       Build the application for production
  preview [directory]     Preview the production build
  check [directory]       Parse project files and report diagnostics
  generate <type> <name>  Generate a component or route

Global options:
  -h, --help              Show this help message
  -v, --version           Show the CLI version`;

/** Options accepted by `runCli`. */
export interface RunCliOptions {
  /** Working directory used to resolve project paths. Defaults to process.cwd(). */
  readonly cwd?: string;
}

type CommandHandler = (args: readonly string[], cwd: string) => Promise<void>;

const COMMANDS: Readonly<Record<string, CommandHandler>> = {
  start: startCommand,
  create: createCommand,
  dev: devCommand,
  build: buildCommand,
  preview: previewCommand,
  check: checkCommand,
  generate: generateCommand,
};

/**
 * Runs the Tarsier.js CLI with `argv` (excluding the executable and script
 * path) and resolves to the process exit code.
 */
export async function runCli(
  argv: readonly string[],
  options?: RunCliOptions | string,
): Promise<number> {
  const cwd = typeof options === 'string' ? options : (options?.cwd ?? process.cwd());
  const logger = createLogger('tarsier');

  if (argv.length === 0) {
    console.log(USAGE);
    return 0;
  }

  const first = argv[0];
  if (first === undefined) {
    console.log(USAGE);
    return 0;
  }

  if (first === '--help' || first === '-h' || first === 'help') {
    console.log(USAGE);
    return 0;
  }
  if (first === '--version' || first === '-v' || first === 'version') {
    console.log(CLI_VERSION);
    return 0;
  }

  if (first.startsWith('-')) {
    logger.error(`Unknown option "${first}".`);
    console.log(USAGE);
    return 1;
  }

  const handler = COMMANDS[first];
  if (handler === undefined) {
    logger.error(`Unknown command "${first}".`);
    console.log(USAGE);
    return 1;
  }

  try {
    await handler(argv.slice(1), cwd);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(message);
    return 1;
  }
}
