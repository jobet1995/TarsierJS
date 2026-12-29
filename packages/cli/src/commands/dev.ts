// `tarsier dev` command: Vite development server.
import { parseArguments, parsePort } from '../utilities/arguments.js';
import { createLogger } from '../utilities/logger.js';
import { loadTarsierVitePlugin, loadVite, resolveProjectRoot } from '../utilities/project-root.js';

const USAGE = `Usage: tarsier dev [directory] [options]

Start the Tarsier.js development server using Vite.

Options:
      --host <host>       Hostname to listen on
  -p, --port <port>       Port to listen on
  -o, --open              Open the app in the default browser
      --mode <mode>       Vite mode (default: development)
      --base <path>       Public base path
  -h, --help              Show this help message`;

/**
 * Runs the `dev` command with raw CLI arguments (excluding the command name).
 */
export async function devCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['host', 'port', 'mode', 'base'],
    booleanFlags: ['help', 'open'],
    aliases: { h: 'help', p: 'port', o: 'open' },
  });
  const logger = createLogger('dev');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const root = await resolveProjectRoot(parsed.positionals[0] ?? '.', cwd);
  const port = parsePort(parsed.values.get('port'));
  const host = parsed.values.get('host');
  const mode = parsed.values.get('mode');
  const base = parsed.values.get('base');
  const vite = await loadVite();
  const tarsierCompilerPlugin = await loadTarsierVitePlugin();

  const server = await vite.createServer({
    root,
    configFile: false,
    plugins: [tarsierCompilerPlugin()],
    ...(mode !== undefined ? { mode } : {}),
    ...(base !== undefined ? { base } : {}),
    server: {
      ...(host !== undefined ? { host } : {}),
      ...(port !== undefined ? { port } : {}),
      ...(parsed.booleans.has('open') ? { open: true } : {}),
    },
  });

  await server.listen();
  server.printUrls();
  logger.info(`Tarsier.js development server ready for ${root}.`);
}
