// Programmatic API and command registry placeholders for @tarsier/cli.
//
// Phase 3 priority: implement argument parsing, command dispatch, and project
// generation. Everything below is a placeholder that throws a "not
// implemented" error.

export { createCommand } from './commands/create.js';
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

/**
 * Runs the Tarsier.js CLI with `argv` (excluding the executable and script
 * path) and resolves to the process exit code.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function runCli(argv: readonly string[]): Promise<number> {
  void argv;
  throw new Error('@tarsier/cli: the CLI is not implemented yet.');
}
