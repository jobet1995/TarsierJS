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

const KEEP_FILE = '# Keeps this directory in version control.\n';
const TARSIER_DEPENDENCY_RANGE = '^0.1.0';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function packageJson(name: string, template: ProjectTemplate): string {
  const dependencies: Record<string, string> = {
    '@tarsierjs/core': TARSIER_DEPENDENCY_RANGE,
    '@tarsierjs/runtime-dom': TARSIER_DEPENDENCY_RANGE,
  };
  if (template === 'basic') dependencies['@tarsierjs/reactivity'] = TARSIER_DEPENDENCY_RANGE;
  if (template === 'router') dependencies['@tarsierjs/router'] = TARSIER_DEPENDENCY_RANGE;

  return `${JSON.stringify(
    {
      name,
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        start: 'tarsier start .',
        dev: 'tarsier dev',
        build: 'tarsier build',
        preview: 'tarsier preview',
        check: 'tarsier check',
        typecheck: 'tsc -p tsconfig.json --noEmit',
      },
      dependencies,
      devDependencies: {
        '@tarsierjs/cli': TARSIER_DEPENDENCY_RANGE,
        '@tarsierjs/compiler': TARSIER_DEPENDENCY_RANGE,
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
        jsxImportSource: '@tarsierjs/core',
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
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>${escapeHtml(name)} | Tarsier.js</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.trx"></script>
  </body>
</html>
`;
}

function faviconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Tarsier.js">
  <rect width="64" height="64" rx="16" fill="#0c1528"/>
  <circle cx="32" cy="32" r="18" fill="#f59e0b"/>
  <circle cx="25" cy="28" r="5" fill="#0c1528"/>
  <circle cx="39" cy="28" r="5" fill="#0c1528"/>
  <path d="M24 40c4 5 12 5 16 0" fill="none" stroke="#0c1528" stroke-width="3" stroke-linecap="round"/>
</svg>
`;
}

function stylesCss(): string {
  return `:root {
  color: #0b1220;
  background: #f8fafc;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    sans-serif;
  line-height: 1.5;
}

body {
  margin: 0;
  padding: 2rem 1rem;
}

main {
  max-width: 44rem;
  margin: 0 auto;
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  background: #ffffff;
}

h1 {
  margin-top: 0;
}

button {
  font: inherit;
  padding: 0.45rem 0.85rem;
  border: 1px solid #0b1220;
  border-radius: 0.45rem;
  color: #ffffff;
  background: #0b1220;
  cursor: pointer;
}
`;
}

function mainModule(): string {
  return `import { createApp } from '@tarsierjs/core';
import { createRenderer } from '@tarsierjs/runtime-dom';
import { App } from './app.trx';
import './styles.css';

const container = document.getElementById('root');

if (container !== null) {
  createApp(App, { renderer: createRenderer(), container }).mount();
}
`;
}

function counterComponent(): string {
  return `import { createSignal } from '@tarsierjs/reactivity';

export default function Counter() {
  const [count, setCount] = createSignal(0);

  return (
    <button class="counter" type="button" onClick={() => setCount((value) => value + 1)}>
      Count: {count()}
    </button>
  );
}

@style
.counter {
  border-color: #f59e0b;
  color: #0b1220;
  background: #fffbeb;
}
`;
}

function appModule(name: string, template: ProjectTemplate): string {
  if (template === 'minimal') {
    return `import type { JSX } from '@tarsierjs/core/jsx-runtime';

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
    return `import { onCleanup } from '@tarsierjs/core';
import type { JSX } from '@tarsierjs/core/jsx-runtime';
import { RouterView, createRouter, defineRoutes } from '@tarsierjs/router';
import NavBar from './components/NavBar.trs';
import AboutPage from './routes/AboutPage.trs';
import HomePage from './routes/HomePage.trs';

const routes = defineRoutes([
  { path: '/', name: 'home', component: HomePage },
  { path: '/about', name: 'about', component: AboutPage },
]);

export function App(): JSX.Element {
  const router = createRouter({ routes });
  onCleanup(() => router.dispose());

  return (
    <main>
      <h1>${escapeHtml(name)}</h1>
      <NavBar />
      <RouterView />
    </main>
  );
}
`;
  }

  return `import type { JSX } from '@tarsierjs/core/jsx-runtime';
import Counter from './components/Counter.trs';

export function App(): JSX.Element {
  return (
    <main>
      <h1>${escapeHtml(name)}</h1>
      <p>See changes. React instantly.</p>
      <Counter />
    </main>
  );
}
`;
}

function navBarComponent(): string {
  return `import { Link } from '@tarsierjs/router';

export default function NavBar() {
  return (
    <nav class="nav">
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
    </nav>
  );
}

@style
.nav {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.nav a {
  color: #0b1220;
  font-weight: 600;
}
`;
}

function routePageComponent(title: string, paragraph: string): string {
  return `export default function ${title.replace(/[^A-Za-z0-9]/g, '')}Page() {
  return (
    <section class="page">
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(paragraph)}</p>
    </section>
  );
}

@style
.page h2 {
  margin-top: 0;
}
`;
}

function tarsierConfig(): string {
  return `export default {
  app: {
    entry: 'src/main.trx',
  },
  compiler: {
    jsxImportSource: '@tarsierjs/core',
  },
};
`;
}

function viteConfig(): string {
  return `import { tarsierCompilerPlugin } from '@tarsierjs/compiler/vite';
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
 * Every template creates `src/components/`, `src/routes/`, and `public/` so the
 * project structure is complete from the first run.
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

  const files: (readonly [string, string])[] = [
    ['package.json', packageJson(name, options.template)],
    ['tsconfig.json', tsconfigJson()],
    ['index.html', indexHtml(name)],
    ['public/favicon.svg', faviconSvg()],
    ['src/main.trx', mainModule()],
    ['src/app.trx', appModule(name, options.template)],
    ['src/styles.css', stylesCss()],
    ['tarsier.config.trc', tarsierConfig()],
    ['vite.config.ts', viteConfig()],
    ['.gitignore', gitignore()],
  ];

  if (options.template === 'basic') {
    files.push(
      ['src/components/Counter.trs', counterComponent()],
      ['src/routes/.gitkeep', KEEP_FILE],
    );
  } else if (options.template === 'router') {
    files.push(
      ['src/components/NavBar.trs', navBarComponent()],
      ['src/routes/HomePage.trs', routePageComponent('Home', 'Welcome to your Tarsier.js app.')],
      [
        'src/routes/AboutPage.trs',
        routePageComponent('About', 'Built with @tarsierjs/router and fine-grained reactivity.'),
      ],
    );
  } else {
    files.push(['src/components/.gitkeep', KEEP_FILE], ['src/routes/.gitkeep', KEEP_FILE]);
  }

  for (const [relativePath, contents] of files) {
    const filePath = path.join(targetDirectory, ...relativePath.split('/'));
    await writeTextFile(filePath, contents);
  }
}
