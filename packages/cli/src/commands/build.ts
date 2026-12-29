// `tarsier build` command: production build through Vite.
import { parseArguments } from '../utilities/arguments.js';
import { createLogger } from '../utilities/logger.js';
import { loadTarsierVitePlugin, loadVite, resolveProjectRoot } from '../utilities/project-root.js';

const USAGE = `Usage: tarsier build [directory] [options]

Build a Tarsier.js application for production using Vite.

Options:
      --mode <mode>       Vite mode (default: production)
      --outDir <dir>      Output directory (default: dist)
      --base <path>       Public base path
  -h, --help              Show this help message`;

/**
 * Runs the `build` command with raw CLI arguments (excluding the command name).
 */
export async function buildCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['mode', 'outDir', 'out-dir', 'base'],
    booleanFlags: ['help'],
    aliases: { h: 'help' },
  });
  const logger = createLogger('build');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const root = await resolveProjectRoot(parsed.positionals[0] ?? '.', cwd);
  const vite = await loadVite();
  const tarsierCompilerPlugin = await loadTarsierVitePlugin();
  const mode = parsed.values.get('mode');
  const outDir = parsed.values.get('outDir') ?? parsed.values.get('out-dir');
  const base = parsed.values.get('base');

  await vite.build({
    root,
    configFile: false,
    plugins: [tarsierCompilerPlugin()],
    ...(mode !== undefined ? { mode } : {}),
    ...(base !== undefined ? { base } : {}),
    ...(outDir !== undefined ? { build: { outDir } } : {}),
  });

  logger.success(`Built Tarsier.js application from ${root}.`);
}
