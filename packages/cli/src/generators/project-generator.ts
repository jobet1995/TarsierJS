// Project generator for the built-in Tarsier.js templates.
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import {
  ensureDirectory,
  pathExists,
  removePath,
  writeTextFile,
} from '../utilities/file-system.js';

/** Built-in project templates. */
export type ProjectTemplate = 'basic' | 'minimal' | 'router';

/** Options for `generateProject`. */
export interface ProjectGeneratorOptions {
  /** Package name for the generated project. */
  readonly name: string;
  /** Target directory for the generated project. */
  readonly directory: string;
  /** Template to scaffold. */
  readonly template: ProjectTemplate;
  /** Overwrite an existing non-empty target directory. Defaults to false. */
  readonly force?: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function packageJson(name: string, template: ProjectTemplate): string {
  const dependencies: Record<string, string> = {
    '@tarsier/core': '*',
    '@tarsier/runtime-dom': '*',
  };
  if (template === 'basic') dependencies['@tarsier/reactivity'] = '*';
  if (template === 'router') dependencies['@tarsier/router'] = '*';

  return `${JSON.stringify(
    {
      name,
      version: '0.0.0',
      private: true,
      type: 'module',
      scripts: {
        start: 'tarsier dev',
        dev: 'tarsier dev',
        build: 'tarsier build',
        preview: 'tarsier preview',
        check: 'tarsier check',
        typecheck: 'tsc -p tsconfig.json --noEmit',
      },
      dependencies,
      devDependencies: {
        '@tarsier/compiler': '*',
        typescript: '~6.0.3',
        vite: '^8.4.6',
      },
    },
    null,
    2,
  )}\n`;
}

function tsconfigJson(): string {
  return `${JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        jsx: 'react-jsx',
        jsxImportSource: '@tarsier/core',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        types: ['vite/client'],
      },
      include: ['src', 'vite.config.ts'],
    },
    null,
    2,
  )}\n`;
}

function indexHtml(name: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(name)} | Tarsier.js</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.trx"></script>
  </body>
</html>
`;
}

function mainModule(): string {
  return `import { createApp } from '@tarsier/core';
import { createRenderer } from '@tarsier/runtime-dom';
import { App } from './app.trx';

const container = document.getElementById('root');

if (container !== null) {
  createApp(App, { renderer: createRenderer(), container }).mount();
}
`;
}

function appModule(name: string, template: ProjectTemplate): string {
  if (template === 'minimal') {
    return `import type { JSX } from '@tarsier/core/jsx-runtime';

export function App(): JSX.Element {
  return (
    <main>
      <h1>${escapeHtml(name)}</h1>
      <p>Built with Tarsier.js.</p>
    </main>
  );
}
`;
  }

  if (template === 'router') {
    return `import type { JSX } from '@tarsier/core/jsx-runtime';
import { RouterView } from '@tarsier/router';

export function App(): JSX.Element {
  return (
    <main>
      <h1>${escapeHtml(name)}</h1>
      <RouterView />
    </main>
  );
}
`;
  }

  return `import { createSignal } from '@tarsier/reactivity';
import type { JSX } from '@tarsier/core/jsx-runtime';

export function App(): JSX.Element {
  const [count, setCount] = createSignal(0);

  return (
    <main>
      <h1>${escapeHtml(name)}</h1>
      <p>See changes. React instantly.</p>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Count: {count()}
      </button>
    </main>
  );
}
`;
}

function tarsierConfig(): string {
  return `export default {
  app: {
    entry: 'src/main.trx',
  },
  compiler: {
    jsxImportSource: '@tarsier/core',
  },
};
`;
}

function viteConfig(): string {
  return `import { tarsierCompilerPlugin } from '@tarsier/compiler/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tarsierCompilerPlugin()],
});
`;
}

function gitignore(): string {
  return `node_modules
dist
.vite
coverage
*.local
`;
}

function assertTemplate(template: string): asserts template is ProjectTemplate {
  if (template !== 'basic' && template !== 'minimal' && template !== 'router') {
    throw new Error(
      `Unknown project template "${template}". Available templates: basic, minimal, router.`,
    );
  }
}

/**
 * Generates a new Tarsier.js project in `options.directory`.
 *
 * Refuses to overwrite an existing non-empty directory unless `force` is true.
 */
export async function generateProject(options: ProjectGeneratorOptions): Promise<void> {
  const name = options.name.trim();
  if (name.length === 0) {
    throw new Error('Project name must not be empty.');
  }
  assertTemplate(options.template);
  const targetDirectory = path.resolve(options.directory);

  if (await pathExists(targetDirectory)) {
    const info = await stat(targetDirectory);
    if (!info.isDirectory()) {
      throw new Error(
        `Cannot create project at "${targetDirectory}": a file with that name already exists.`,
      );
    }
    const entries = await readdir(targetDirectory);
    if (entries.length > 0) {
      if (options.force !== true) {
        throw new Error(
          `Cannot create project at "${targetDirectory}": target directory is not empty. Use --force to overwrite.`,
        );
      }
      await removePath(targetDirectory);
    }
  }

  await ensureDirectory(targetDirectory);

  const files: readonly (readonly [string, string])[] = [
    ['package.json', packageJson(name, options.template)],
    ['tsconfig.json', tsconfigJson()],
    ['index.html', indexHtml(name)],
    ['src/main.trx', mainModule()],
    ['src/app.trx', appModule(name, options.template)],
    ['tarsier.config.trc', tarsierConfig()],
    ['vite.config.ts', viteConfig()],
    ['.gitignore', gitignore()],
  ];

  for (const [relativePath, contents] of files) {
    const filePath = path.join(targetDirectory, ...relativePath.split('/'));
    await writeTextFile(filePath, contents);
  }
}
