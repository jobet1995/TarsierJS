// @vitest-environment node

import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildCommand,
  checkCommand,
  createCommand,
  devCommand,
  ensureDirectory,
  pathExists,
  previewCommand,
  runCli,
  startCommand,
} from '../src/index.js';
import { prepareStartProject } from '../src/commands/start.js';

const tempDirectories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const directory = await mkdtemp(path.join(tmpdir(), 'tarsier-cli-cmd-'));
  tempDirectories.push(directory);
  return directory;
}

function captureConsole(): { log: string[]; warn: string[]; error: string[] } {
  const output = { log: [] as string[], warn: [] as string[], error: [] as string[] };
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    output.log.push(args.map(String).join(' '));
  });
  vi.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
    output.warn.push(args.map(String).join(' '));
  });
  vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    output.error.push(args.map(String).join(' '));
  });
  return output;
}

afterEach(async () => {
  vi.restoreAllMocks();
  for (const directory of tempDirectories.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

describe('commands', () => {
  it('dispatches create, dev, build, preview, check, and generate', async () => {
    const root = await createTempDirectory();
    const output = captureConsole();

    expect(await runCli(['--help'])).toBe(0);
    expect(output.log.join('\n')).toContain('Usage:');
    expect(output.log.join('\n')).toContain('start');
    expect(output.log.join('\n')).toContain('create');
    expect(output.log.join('\n')).toContain('generate');

    expect(await runCli(['--version'])).toBe(0);
    expect(output.log.join('\n')).toContain('0.1.0');

    expect(await runCli(['create', 'demo-app', '--template', 'minimal'], { cwd: root })).toBe(0);
    expect(
      await runCli(['generate', 'component', 'Counter'], { cwd: path.join(root, 'demo-app') }),
    ).toBe(0);
    expect(await runCli(['check'], { cwd: path.join(root, 'demo-app') })).toBe(0);

    const app = await readFile(path.join(root, 'demo-app', 'src', 'app.trx'), 'utf8');
    expect(app).toContain('demo-app');
    const component = await readFile(
      path.join(root, 'demo-app', 'src', 'components', 'Counter.trs'),
      'utf8',
    );
    expect(component).toContain('export default function Counter');

    expect(
      await runCli(['generate', 'route', 'user-profile'], { cwd: path.join(root, 'demo-app') }),
    ).toBe(0);
    const route = await readFile(
      path.join(root, 'demo-app', 'src', 'routes', 'UserProfilePage.trs'),
      'utf8',
    );
    expect(route).toContain('export default function UserProfilePage');

    for (const command of ['start', 'dev', 'build', 'preview', 'check', 'generate', 'create']) {
      output.log.length = 0;
      expect(await runCli([command, '--help'])).toBe(0);
      expect(output.log.join('\n')).toContain('Usage: tarsier');
      expect(output.log.join('\n')).toContain(command);
    }
  });

  it('prints usage information for unknown commands', async () => {
    const root = await createTempDirectory();
    const output = captureConsole();

    expect(await runCli(['does-not-exist'], { cwd: root })).toBe(1);
    expect(output.log.join('\n')).toContain('Usage:');
    expect(output.error.join('\n')).toMatch(/Unknown command/i);

    output.log.length = 0;
    expect(await runCli([])).toBe(0);
    expect(output.log.join('\n')).toContain('Usage:');

    output.log.length = 0;
    output.error.length = 0;
    expect(await runCli(['--bogus'])).toBe(1);
    expect(output.log.join('\n')).toContain('Usage:');
    expect(output.error.join('\n')).toMatch(/Unknown option/i);
  });

  it('returns a non-zero exit code when a command fails', async () => {
    const root = await createTempDirectory();
    const output = captureConsole();

    expect(await runCli(['create'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/Missing target directory/i);

    expect(await runCli(['create', 'bad-template', '--template', 'unknown'], { cwd: root })).toBe(
      1,
    );
    expect(output.error.join('\n')).toMatch(/Unknown template/i);

    expect(await runCli(['generate', 'component', 'bad-name'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/PascalCase/i);

    expect(await runCli(['generate', 'widget', 'Thing'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/Unknown generator/i);

    expect(await runCli(['check'], { cwd: path.join(root, 'missing') })).toBe(1);
    expect(output.error.join('\n')).toMatch(/does not exist/i);

    expect(await runCli(['dev', '--port', 'not-a-port'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/Invalid port/i);

    await expect(createCommand(['bad', '--unknown'], root)).rejects.toThrow(/Unknown option/i);
    expect(await runCli(['build'], { cwd: path.join(root, 'missing') })).toBe(1);
    expect(output.error.join('\n')).toMatch(/does not exist/i);
    expect(await runCli(['dev'], { cwd: path.join(root, 'missing') })).toBe(1);
    expect(await runCli(['preview'], { cwd: path.join(root, 'missing') })).toBe(1);
  });

  it('refuses to overwrite a non-empty project from the CLI', async () => {
    const root = await createTempDirectory();
    const output = captureConsole();

    expect(await runCli(['create', 'existing'], { cwd: root })).toBe(0);
    await writeFile(path.join(root, 'existing', 'keep.txt'), 'keep', 'utf8');
    expect(await runCli(['create', 'existing'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/not empty/i);

    expect(await runCli(['create', 'existing', '--force'], { cwd: root })).toBe(0);
    expect(await readFile(path.join(root, 'existing', 'package.json'), 'utf8')).toContain(
      '"existing"',
    );
  });

  it('reports diagnostics from check for invalid project files', async () => {
    const root = await createTempDirectory();
    const output = captureConsole();
    await runCli(['create', 'broken-app', '--template', 'minimal'], { cwd: root });
    const project = path.join(root, 'broken-app');

    await writeFile(path.join(project, 'src', 'broken.ts'), 'const value = ;\n', 'utf8');
    await writeFile(
      path.join(project, 'src', 'Broken.trs'),
      'export default function Broken() { return <div />; }\n  @style\n.a { color: red; }\n',
      'utf8',
    );
    await writeFile(
      path.join(project, 'src', 'NoDefault.trs'),
      'export function Missing() { return <div />; }\n',
      'utf8',
    );

    await expect(checkCommand([], project)).rejects.toThrow(/Check failed/i);
    const errorOutput = output.error.join('\n');
    expect(errorOutput).toMatch(/broken\.ts/);
    expect(errorOutput).toMatch(/TS/);
    expect(errorOutput).toMatch(/column 0/i);
    expect(errorOutput).toMatch(/default export/i);

    output.error.length = 0;
    expect(await runCli(['check', '--json'], { cwd: project })).toBe(1);
    expect(output.log.join('\n')).toContain('"severity": "error"');
    expect(output.error.join('\n')).toMatch(/Check failed/i);

    await expect(checkCommand(['--help'])).resolves.toBeUndefined();
  });

  it('exposes help for Vite commands without starting servers', async () => {
    const output = captureConsole();
    await expect(devCommand(['--help'])).resolves.toBeUndefined();
    await expect(buildCommand(['--help'])).resolves.toBeUndefined();
    await expect(previewCommand(['--help'])).resolves.toBeUndefined();
    expect(output.log.join('\n')).toContain('tarsier dev');
    expect(output.log.join('\n')).toContain('tarsier build');
    expect(output.log.join('\n')).toContain('tarsier preview');
    expect(output.log.join('\n')).toContain('Usage: tarsier dev');
    expect(output.log.join('\n')).toContain('Usage: tarsier build');
    expect(output.log.join('\n')).toContain('Usage: tarsier preview');

    const root = await createTempDirectory();
    await expect(buildCommand([], path.join(root, 'missing'))).rejects.toThrow(/does not exist/i);
    await expect(devCommand(['--port', '0'], root)).rejects.toThrow(/Invalid port/i);
    await expect(previewCommand(['--port', '99999'], root)).rejects.toThrow(/Invalid port/i);
  });

  it('scaffolds missing projects for tarsier start and preserves existing ones', async () => {
    const root = await createTempDirectory();

    const prepared = await prepareStartProject('demo', root, { template: 'basic' });
    expect(prepared.created).toBe(true);
    expect(prepared.root).toBe(path.join(root, 'demo'));
    expect(await pathExists(path.join(root, 'demo', 'package.json'))).toBe(true);
    expect(await pathExists(path.join(root, 'demo', 'src', 'components', 'Counter.trs'))).toBe(
      true,
    );
    expect(await pathExists(path.join(root, 'demo', 'src', 'routes', '.gitkeep'))).toBe(true);

    await writeFile(path.join(root, 'demo', 'keep.txt'), 'keep', 'utf8');
    const existing = await prepareStartProject('demo', root, { template: 'router' });
    expect(existing.created).toBe(false);
    expect(await readFile(path.join(root, 'demo', 'keep.txt'), 'utf8')).toBe('keep');
    expect(await pathExists(path.join(root, 'demo', 'src', 'components', 'Counter.trs'))).toBe(
      true,
    );

    await ensureDirectory(path.join(root, 'empty'));
    const empty = await prepareStartProject('empty', root, { template: 'minimal' });
    expect(empty.created).toBe(true);
    expect(await pathExists(path.join(root, 'empty', 'src', 'components', '.gitkeep'))).toBe(true);

    const other = path.join(root, 'other');
    await ensureDirectory(other);
    await writeFile(path.join(other, 'notes.txt'), 'keep', 'utf8');
    await expect(prepareStartProject('other', root)).rejects.toThrow(
      /does not contain a Tarsier\.js project/i,
    );
    const forced = await prepareStartProject('other', root, { template: 'router', force: true });
    expect(forced.created).toBe(true);
    expect(await pathExists(path.join(other, 'src', 'routes', 'HomePage.trs'))).toBe(true);

    const fileTarget = path.join(root, 'plain-file');
    await writeFile(fileTarget, 'x', 'utf8');
    await expect(prepareStartProject('plain-file', root)).rejects.toThrow(/file with that name/i);
    await expect(prepareStartProject('   ', root)).rejects.toThrow(/Missing project name/i);
  });

  it('validates tarsier start arguments and exposes start help', async () => {
    const root = await createTempDirectory();
    const output = captureConsole();

    await expect(startCommand(['--help'])).resolves.toBeUndefined();
    expect(output.log.join('\n')).toContain('Usage: tarsier start');
    expect(output.log.join('\n')).toContain('start');

    expect(await runCli(['start'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/Missing project name/i);

    expect(await runCli(['start', 'demo', '--template', 'unknown'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/Unknown template/i);

    expect(await runCli(['start', 'demo', '--bogus'], { cwd: root })).toBe(1);
    expect(output.error.join('\n')).toMatch(/Unknown option/i);
    expect(await pathExists(path.join(root, 'demo'))).toBe(false);
  });

  it('keeps the executable entry point shebang intact', async () => {
    const cliPath = fileURLToPath(new URL('../src/cli.ts', import.meta.url));
    const source = await readFile(cliPath, 'utf8');
    expect(source.startsWith('#!/usr/bin/env node\n')).toBe(true);
  });
});
