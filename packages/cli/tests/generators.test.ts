// @vitest-environment node

import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ensureDirectory,
  generateComponent,
  generateProject,
  pathExists,
  writeTextFile,
} from '../src/index.js';

const tempDirectories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const directory = await mkdtemp(path.join(tmpdir(), 'tarsier-cli-gen-'));
  tempDirectories.push(directory);
  return directory;
}

async function listTree(root: string, prefix = ''): Promise<string[]> {
  const entries = await readdir(path.join(root, prefix), { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const relative = prefix.length > 0 ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await listTree(root, relative)));
    } else {
      files.push(relative);
    }
  }
  return files.sort();
}

afterEach(async () => {
  for (const directory of tempDirectories.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

describe('generators', () => {
  it('copies the selected project template into the target directory', async () => {
    const root = await createTempDirectory();
    const target = path.join(root, 'my-app');

    await generateProject({ name: 'my-app', directory: target, template: 'basic' });

    expect(await listTree(target)).toEqual([
      '.gitignore',
      'index.html',
      'package.json',
      'public/favicon.svg',
      'src/app.trx',
      'src/components/Counter.trs',
      'src/main.trx',
      'src/routes/.gitkeep',
      'src/styles.css',
      'tarsier.config.trc',
      'tsconfig.json',
      'vite.config.ts',
    ]);

    const packageJson = JSON.parse(await readFile(path.join(target, 'package.json'), 'utf8')) as {
      name: string;
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
    };
    expect(packageJson.name).toBe('my-app');
    expect(packageJson.scripts.dev).toBe('tarsier dev');
    expect(packageJson.scripts.start).toBe('tarsier start .');
    expect(packageJson.dependencies['@jobet1995/core']).toBe('^0.1.0');
    expect(packageJson.dependencies['@jobet1995/reactivity']).toBe('^0.1.0');

    const main = await readFile(path.join(target, 'src', 'main.trx'), 'utf8');
    expect(main).toContain("from '@jobet1995/core'");
    expect(main).toContain("from '@jobet1995/runtime-dom'");
    expect(main).toContain("from './app.trx'");
    expect(main).toContain("import './styles.css'");

    const app = await readFile(path.join(target, 'src', 'app.trx'), 'utf8');
    expect(app).toContain("from './components/Counter.trs'");
    expect(app).toContain('export function App()');

    const counter = await readFile(path.join(target, 'src', 'components', 'Counter.trs'), 'utf8');
    expect(counter).toContain("from '@jobet1995/reactivity'");
    expect(counter).toContain('export default function Counter()');

    const styles = await readFile(path.join(target, 'src', 'styles.css'), 'utf8');
    expect(styles).toContain('font-family');

    const viteConfig = await readFile(path.join(target, 'vite.config.ts'), 'utf8');
    expect(viteConfig).toContain("from '@jobet1995/compiler/vite'");
    expect(viteConfig).toContain('tarsierCompilerPlugin()');

    const html = await readFile(path.join(target, 'index.html'), 'utf8');
    expect(html).toContain('/src/main.trx');
    expect(html).toContain('id="root"');
  });

  it('replaces the package name in generated template files', async () => {
    const root = await createTempDirectory();
    const target = path.join(root, 'custom-name');

    await generateProject({ name: 'acme-tarsier-app', directory: target, template: 'minimal' });

    const packageJson = JSON.parse(await readFile(path.join(target, 'package.json'), 'utf8')) as {
      name: string;
      dependencies: Record<string, string>;
    };
    expect(packageJson.name).toBe('acme-tarsier-app');
    expect(packageJson.dependencies['@jobet1995/reactivity']).toBeUndefined();

    const html = await readFile(path.join(target, 'index.html'), 'utf8');
    expect(html).toContain('acme-tarsier-app');
    const app = await readFile(path.join(target, 'src', 'app.trx'), 'utf8');
    expect(app).toContain('acme-tarsier-app');

    const routerTarget = path.join(root, 'router-app');
    await generateProject({ name: 'router-app', directory: routerTarget, template: 'router' });
    const routerPackage = JSON.parse(
      await readFile(path.join(routerTarget, 'package.json'), 'utf8'),
    ) as { dependencies: Record<string, string> };
    expect(routerPackage.dependencies['@jobet1995/router']).toBe('^0.1.0');
    expect(await listTree(routerTarget)).toEqual([
      '.gitignore',
      'index.html',
      'package.json',
      'public/favicon.svg',
      'src/app.trx',
      'src/components/NavBar.trs',
      'src/main.trx',
      'src/routes/AboutPage.trs',
      'src/routes/HomePage.trs',
      'src/styles.css',
      'tarsier.config.trc',
      'tsconfig.json',
      'vite.config.ts',
    ]);
    const routerApp = await readFile(path.join(routerTarget, 'src', 'app.trx'), 'utf8');
    expect(routerApp).toContain('createRouter');
    expect(routerApp).toContain("from './components/NavBar.trs'");
    expect(routerApp).toContain("from './routes/HomePage.trs'");
    expect(routerApp).toContain("from './routes/AboutPage.trs'");
    expect(routerApp).toContain('<RouterView />');
    expect(
      await readFile(path.join(routerTarget, 'src', 'components', 'NavBar.trs'), 'utf8'),
    ).toContain('Link');
    expect(
      await readFile(path.join(routerTarget, 'src', 'routes', 'HomePage.trs'), 'utf8'),
    ).toContain('export default function HomePage()');
    expect(
      await readFile(path.join(routerTarget, 'src', 'routes', 'AboutPage.trs'), 'utf8'),
    ).toContain('export default function AboutPage()');
  });

  it('creates a typed .trs single-file component from a PascalCase name', async () => {
    const root = await createTempDirectory();
    const directory = path.join(root, 'src', 'components');

    await generateComponent({ name: 'CounterCard', directory });

    const filePath = path.join(directory, 'CounterCard.trs');
    expect(await pathExists(filePath)).toBe(true);
    const source = await readFile(filePath, 'utf8');
    expect(source).toContain('export interface CounterCardProps');
    expect(source).toContain('export default function CounterCard(props: CounterCardProps)');
    expect(source).toContain('<div class="counter-card">');
    expect(source).toContain('@style');
    expect(source).toContain('.counter-card {');
  });

  it('refuses to overwrite an existing file or directory', async () => {
    const root = await createTempDirectory();
    const projectDir = path.join(root, 'project');
    await ensureDirectory(projectDir);
    await writeTextFile(path.join(projectDir, 'existing.txt'), 'keep');

    await expect(
      generateProject({ name: 'project', directory: projectDir, template: 'basic' }),
    ).rejects.toThrow(/not empty/i);
    expect(await readFile(path.join(projectDir, 'existing.txt'), 'utf8')).toBe('keep');

    await generateProject({
      name: 'project',
      directory: projectDir,
      template: 'basic',
      force: true,
    });
    expect(await pathExists(path.join(projectDir, 'existing.txt'))).toBe(false);
    expect(await pathExists(path.join(projectDir, 'package.json'))).toBe(true);

    const fileTarget = path.join(root, 'not-a-directory');
    await writeFile(fileTarget, 'file', 'utf8');
    await expect(
      generateProject({ name: 'nope', directory: fileTarget, template: 'basic' }),
    ).rejects.toThrow(/file/i);

    const componentDir = path.join(root, 'components');
    await generateComponent({ name: 'Badge', directory: componentDir });
    await expect(generateComponent({ name: 'Badge', directory: componentDir })).rejects.toThrow(
      /already exists/i,
    );
    await generateComponent({ name: 'Badge', directory: componentDir, force: true });
    await expect(generateComponent({ name: 'badge', directory: componentDir })).rejects.toThrow(
      /PascalCase/i,
    );
    await expect(generateComponent({ name: 'Badge', directory: '' })).rejects.toThrow(/directory/i);
    await expect(
      generateProject({
        name: 'bad-template',
        directory: path.join(root, 'bad'),
        template: 'nope' as never,
      }),
    ).rejects.toThrow(/Unknown project template/i);
    await expect(
      generateProject({ name: ' ', directory: path.join(root, 'blank'), template: 'basic' }),
    ).rejects.toThrow(/name/i);
  });

  it('accepts an existing empty target directory', async () => {
    const root = await createTempDirectory();
    const target = path.join(root, 'empty');
    await ensureDirectory(target);
    await generateProject({ name: 'empty', directory: target, template: 'minimal' });
    expect(await pathExists(path.join(target, 'package.json'))).toBe(true);
  });

  it('provides file-system utilities with clear errors', async () => {
    const root = await createTempDirectory();
    const missing = path.join(root, 'missing');
    expect(await pathExists(missing)).toBe(false);

    await ensureDirectory(path.join(root, 'nested', 'dir'));
    expect(await pathExists(path.join(root, 'nested', 'dir'))).toBe(true);

    const filePath = path.join(root, 'nested', 'file.txt');
    await writeTextFile(filePath, 'hello');
    expect(await pathExists(filePath)).toBe(true);
    expect(await readFile(filePath, 'utf8')).toBe('hello');

    await ensureDirectory(filePath).then(
      () => {
        throw new Error('expected ensureDirectory to reject a file path');
      },
      (error: unknown) => {
        expect(error instanceof Error ? error.message : String(error)).toMatch(
          /file with that name/i,
        );
      },
    );
  });
});
