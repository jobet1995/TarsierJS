// `tarsier create` command.
import path from 'node:path';
import { generateProject, type ProjectTemplate } from '../generators/project-generator.js';
import { parseArguments } from '../utilities/arguments.js';
import { createLogger } from '../utilities/logger.js';

const USAGE = `Usage: tarsier create <directory> [options]

Scaffold a new Tarsier.js project.

Options:
  -t, --template <name>  Project template: basic, minimal, router (default: basic)
      --name <name>      Package name (default: target directory name)
  -f, --force            Overwrite an existing non-empty target directory
  -h, --help             Show this help message`;

function isTemplate(value: string): value is ProjectTemplate {
  return value === 'basic' || value === 'minimal' || value === 'router';
}

/**
 * Runs the `create` command with raw CLI arguments (excluding the command
 * name itself).
 */
export async function createCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['template', 'name'],
    booleanFlags: ['help', 'force', 'version'],
    aliases: { h: 'help', t: 'template', f: 'force', v: 'version' },
  });
  const logger = createLogger('create');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const targetArgument = parsed.positionals[0];
  if (targetArgument === undefined) {
    throw new Error(`Missing target directory.\n\n${USAGE}`);
  }
  if (parsed.positionals.length > 1) {
    throw new Error(`Unexpected extra argument "${parsed.positionals[1] ?? ''}".`);
  }

  const templateValue = parsed.values.get('template') ?? 'basic';
  if (!isTemplate(templateValue)) {
    throw new Error(
      `Unknown template "${templateValue}". Available templates: basic, minimal, router.`,
    );
  }

  const targetDirectory = path.resolve(cwd, targetArgument);
  const packageName =
    parsed.values.get('name')?.trim() ||
    (path.basename(targetDirectory).length > 0 ? path.basename(targetDirectory) : 'tarsier-app');

  await generateProject({
    name: packageName,
    directory: targetDirectory,
    template: templateValue,
    force: parsed.booleans.has('force'),
  });

  logger.success(`Created Tarsier.js project "${packageName}" in ${targetDirectory}.`);
}
