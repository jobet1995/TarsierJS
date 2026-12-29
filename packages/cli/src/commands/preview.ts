// `tarsier preview` command: preview the production build.
import { parseArguments, parsePort } from '../utilities/arguments.js';
import { createLogger } from '../utilities/logger.js';
import { loadTarsierVitePlugin, loadVite, resolveProjectRoot } from '../utilities/project-root.js';

const USAGE = `Usage: tarsier preview [directory] [options]

Serve the production build locally with Vite.

Options:
      --host <host>       Hostname to listen on
  -p, --port <port>       Port to listen on
  -o, --open              Open the app in the default browser
      --base <path>       Public base path
  -h, --help              Show this help message`;

/**
 * Runs the `preview` command with raw CLI arguments (excluding the command
 * name).
 */
export async function previewCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['host', 'port', 'base'],
    booleanFlags: ['help', 'open'],
    aliases: { h: 'help', p: 'port', o: 'open' },
  });
  const logger = createLogger('preview');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const root = await resolveProjectRoot(parsed.positionals[0] ?? '.', cwd);
  const port = parsePort(parsed.values.get('port'));
  const host = parsed.values.get('host');
  const base = parsed.values.get('base');
  const vite = await loadVite();
  const tarsierCompilerPlugin = await loadTarsierVitePlugin();

  const server = await vite.preview({
    root,
    configFile: false,
    plugins: [tarsierCompilerPlugin()],
    ...(base !== undefined ? { base } : {}),
    preview: {
      ...(host !== undefined ? { host } : {}),
      ...(port !== undefined ? { port } : {}),
      ...(parsed.booleans.has('open') ? { open: true } : {}),
    },
  });

  server.printUrls();
  logger.info(`Previewing Tarsier.js build from ${root}.`);
}
