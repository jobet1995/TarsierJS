// `tarsier start` command: scaffold a project if needed and start it with Vite.
import { spawn } from 'node:child_process';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { generateProject, type ProjectTemplate } from '../generators/project-generator.js';
import { parseArguments, parsePort } from '../utilities/arguments.js';
import { isDirectoryEmpty, pathExists } from '../utilities/file-system.js';
import { createLogger } from '../utilities/logger.js';
import { devCommand } from './dev.js';

const USAGE = `Usage: tarsier start <project> [options]

Scaffold a new Tarsier.js project if it does not exist, then start it with Vite.
If the project directory already contains a project, it is started without overwriting files.

Arguments:
  project                 Project name or directory (created when missing)

Options:
  -t, --template <name>   Template for a new project: basic, minimal, router (default: basic)
  -f, --force             Overwrite a non-empty target directory when scaffolding
      --host <host>       Hostname to listen on
  -p, --port <port>       Port to listen on
  -o, --open              Open the app in the default browser
      --mode <mode>       Vite mode (default: development)
      --base <path>       Public base path
  -h, --help              Show this help message`;

/** Result of preparing a project for `tarsier start`. */
export interface PreparedStartProject {
  readonly root: string;
  readonly projectName: string;
  /** True when the project directory was generated during this call. */
  readonly created: boolean;
  readonly template: ProjectTemplate;
}

function isTemplate(value: string): value is ProjectTemplate {
  return value === 'basic' || value === 'minimal' || value === 'router';
}

/**
 * Ensures `project` is a Tarsier.js project directory, generating the default
 * folder structure and template files when the target is missing or empty.
 */
export async function prepareStartProject(
  project: string,
  cwd = process.cwd(),
  options: { readonly template?: ProjectTemplate; readonly force?: boolean } = {},
): Promise<PreparedStartProject> {
  const template = options.template ?? 'basic';
  if (!isTemplate(template)) {
    throw new Error(
      `Unknown template "${String(template)}". Available templates: basic, minimal, router.`,
    );
  }
  if (project.trim().length === 0) {
    throw new Error(`Missing project name.\n\n${USAGE}`);
  }

  const root = path.resolve(cwd, project);
  const projectName = path.basename(root) || 'tarsier-app';
  const force = options.force === true;

  if (await pathExists(root)) {
    const info = await stat(root);
    if (!info.isDirectory()) {
      throw new Error(`Cannot start project at "${root}": a file with that name exists.`);
    }
    if (!force) {
      if (!(await isDirectoryEmpty(root))) {
        if (await pathExists(path.join(root, 'package.json'))) {
          return { root, projectName, created: false, template };
        }
        throw new Error(
          `Cannot start project at "${root}": directory is not empty and does not contain a Tarsier.js project. Use --force to overwrite or choose a new name.`,
        );
      }
    }
  }

  await generateProject({
    name: projectName,
    directory: root,
    template,
    force,
  });

  return { root, projectName, created: true, template };
}

async function installDependencies(
  root: string,
  logger: ReturnType<typeof createLogger>,
): Promise<void> {
  const userAgent = process.env['npm_config_user_agent'] ?? '';
  let command = 'npm';
  if (userAgent.startsWith('pnpm/')) {
    command = 'pnpm';
  } else if (userAgent.startsWith('yarn/')) {
    command = 'yarn';
  } else if (userAgent.startsWith('bun/')) {
    command = 'bun';
  }
  const args = ['install'];

  logger.info(`Installing dependencies in ${root} using ${command}...`);
  await new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.on('error', (error) => {
      reject(new Error(`Failed to start "${command} install": ${error.message}`));
    });
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Dependency installation failed for ${root} (exit code ${code ?? 1}).`));
      }
    });
  });
}

/**
 * Runs the `start` command with raw CLI arguments (excluding the command name).
 */
export async function startCommand(args: readonly string[], cwd = process.cwd()): Promise<void> {
  const parsed = parseArguments(args, {
    valueFlags: ['template', 'host', 'port', 'mode', 'base'],
    booleanFlags: ['help', 'force', 'open'],
    aliases: { h: 'help', t: 'template', f: 'force', p: 'port', o: 'open' },
  });
  const logger = createLogger('start');

  if (parsed.booleans.has('help')) {
    console.log(USAGE);
    return;
  }

  const project = parsed.positionals[0];
  if (project === undefined) {
    throw new Error(`Missing project name.\n\n${USAGE}`);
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

  const port = parsePort(parsed.values.get('port'));
  const host = parsed.values.get('host');
  const mode = parsed.values.get('mode');
  const base = parsed.values.get('base');

  const prepared = await prepareStartProject(project, cwd, {
    template: templateValue,
    force: parsed.booleans.has('force'),
  });

  if (prepared.created) {
    logger.success(
      `Created Tarsier.js project "${prepared.projectName}" in ${prepared.root} (${prepared.template} template).`,
    );
  } else {
    logger.info(
      `Starting existing Tarsier.js project "${prepared.projectName}" in ${prepared.root}.`,
    );
  }

  if (!(await pathExists(path.join(prepared.root, 'node_modules')))) {
    await installDependencies(prepared.root, logger);
  }

  const devArgs: string[] = [prepared.root];
  if (host !== undefined) devArgs.push('--host', host);
  if (port !== undefined) devArgs.push('--port', String(port));
  if (mode !== undefined) devArgs.push('--mode', mode);
  if (base !== undefined) devArgs.push('--base', base);
  if (parsed.booleans.has('open')) devArgs.push('--open');

  await devCommand(devArgs, cwd);
}
