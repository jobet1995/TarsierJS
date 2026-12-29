// `tarsier generate` command.
import path from 'node:path';
import { generateComponent } from '../generators/component-generator.js';
import { parseArguments } from '../utilities/arguments.js';
import { createLogger } from '../utilities/logger.js';

const USAGE = `Usage: tarsier generate <type> <name> [options]

Generate project files.

Types:
  component <Name>       Create a typed .trs component in src/components
  route <name>           Create a route component in src/routes

Options:
  -d, --dir <directory>  Output directory (default: src/components or src/routes)
      --name <name>      Explicit component name
  -f, --force            Overwrite an existing file
  -h, --help             Show this help message`;

function toPascalCase(value: string): string {
  return value
    .split(/[^A-Za-z0-9]+/)
    .filter((part) => part.length > 0)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join('');
}

/**
 * Runs the `generate` command with raw CLI arguments (excluding the command
 * name).
 */
export async function generateCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['dir', 'directory', 'name'],
    booleanFlags: ['help', 'force'],
    aliases: { h: 'help', f: 'force', d: 'dir' },
  });
  const logger = createLogger('generate');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const type = parsed.positionals[0];
  if (type === undefined) {
    throw new Error(`Missing generator type.\n\n${USAGE}`);
  }

  if (type !== 'component' && type !== 'components' && type !== 'route' && type !== 'routes') {
    throw new Error(`Unknown generator "${type}". Supported generators: component, route.`);
  }

  const rawName = parsed.positionals[1] ?? parsed.values.get('name');
  if (rawName === undefined || rawName.length === 0) {
    throw new Error(`Missing ${type} name.\n\n${USAGE}`);
  }

  const isRoute = type === 'route' || type === 'routes';
  let componentName: string;
  if (isRoute) {
    componentName = toPascalCase(rawName);
    if (!/^[A-Z]/.test(componentName)) componentName = `Route${componentName}`;
    if (!componentName.endsWith('Route') && !componentName.endsWith('Page')) {
      componentName = `${componentName}Page`;
    }
  } else {
    componentName = rawName;
  }

  const directoryOption = parsed.values.get('dir') ?? parsed.values.get('directory');
  const directory = path.resolve(
    cwd,
    directoryOption ?? (isRoute ? 'src/routes' : 'src/components'),
  );

  await generateComponent({
    name: componentName,
    directory,
    force: parsed.booleans.has('force'),
  });

  logger.success(`Generated ${componentName} at ${path.join(directory, `${componentName}.trs`)}.`);
}
