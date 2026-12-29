// Publishes every public @tarsierjs/* package in dependency order.
// Usage: npm run publish:packages -- [extra npm publish flags, e.g. --dry-run or --otp=123456]
import { execFileSync, spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const packageOrder = [
  'reactivity',
  'core',
  'runtime-dom',
  'compiler',
  'content',
  'data',
  'forms',
  'i18n',
  'head',
  'server',
  'auth',
  'store',
  'realtime',
  'config',
  'ui',
  'motion',
  'image',
  'pwa',
  'adapters',
  'language-server',
  'server-renderer',
  'router',
  'testing',
  'devtools',
  'cli',
];
const extraArgs = process.argv.slice(2);
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const rootManifest = JSON.parse(await readFile(path.join(projectRoot, 'package.json'), 'utf8'));
const expectedVersion = rootManifest.version;

for (const directory of packageOrder) {
  const packageDirectory = path.join(projectRoot, 'packages', directory);
  const manifestPath = path.join(packageDirectory, 'package.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

  if (manifest.private === true) {
    throw new Error(`${manifest.name} is marked private and cannot be published.`);
  }
  if (manifest.version !== expectedVersion) {
    throw new Error(
      `${manifest.name} is version ${manifest.version}; expected ${expectedVersion} to match the root package.`,
    );
  }
  if (manifest.publishConfig?.access !== 'public') {
    throw new Error(`${manifest.name} must set publishConfig.access to "public".`);
  }
  for (const [dependency, range] of Object.entries(manifest.dependencies ?? {})) {
    if (dependency.startsWith('@tarsierjs/') && range === '*') {
      throw new Error(`${manifest.name} must pin ${dependency} instead of using "*".`);
    }
  }
}

function isPublished(name, version) {
  try {
    const output = execFileSync('npm', ['view', `${name}@${version}`, 'version'], {
      cwd: projectRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      shell: process.platform === 'win32',
    });
    return output.trim() === version;
  } catch {
    return false;
  }
}

for (const directory of packageOrder) {
  const packageDirectory = path.join(projectRoot, 'packages', directory);
  const manifest = JSON.parse(await readFile(path.join(packageDirectory, 'package.json'), 'utf8'));
  if (!extraArgs.includes('--dry-run') && isPublished(manifest.name, manifest.version)) {
    console.log(`Skipping ${manifest.name}@${manifest.version} (already published).`);
    continue;
  }
  console.log(`\n=== ${manifest.name}@${manifest.version} ===`);

  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(npmCommand, ['publish', '--access', 'public', ...extraArgs], {
      cwd: packageDirectory,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('exit', (code) => resolve(code ?? 1));
  });

  if (exitCode !== 0) {
    console.error(`Publish failed for ${manifest.name}. Stopping.`);
    process.exit(exitCode);
  }
}

console.log(
  extraArgs.includes('--dry-run')
    ? '\nDry run complete. No packages were published.'
    : '\nAll @tarsierjs packages published.',
);
