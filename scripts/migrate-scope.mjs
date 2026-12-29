// Publishes all @tarsierjs/* packages, verifies them, then removes or
// deprecates the old @jobet1995/* packages in one run.
// Usage: npm run migrate:scope -- [--dry-run]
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
const oldScope = '@jobet1995';
const newScope = '@tarsierjs';
const oldVersion = '0.1.0';
const dryRun = process.argv.includes('--dry-run');
const cleanupOnly = process.argv.includes('--cleanup-only');
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(command, args, cwd = projectRoot) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(' ')} failed with exit code ${code ?? 1}.`));
    });
  });
}

function runShell(commandLine) {
  return new Promise((resolve, reject) => {
    const child = spawn(commandLine, {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: true,
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command failed with exit code ${code ?? 1}: ${commandLine}`));
    });
  });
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

const manifests = [];
for (const directory of packageOrder) {
  const manifest = JSON.parse(
    await readFile(path.join(projectRoot, 'packages', directory, 'package.json'), 'utf8'),
  );
  if (manifest.name !== `${newScope}/${directory}`) {
    throw new Error(
      `Expected ${newScope}/${directory} in packages/${directory}/package.json, found ${manifest.name}.`,
    );
  }
  manifests.push({ directory, manifest });
}

if (!cleanupOnly) {
  for (const { directory, manifest } of manifests) {
    if (isPublished(manifest.name, manifest.version)) {
      console.log(`Already published: ${manifest.name}@${manifest.version} (skipping publish).`);
      continue;
    }
    console.log(`\n=== Publishing ${manifest.name}@${manifest.version} ===`);
    await run(
      npmCommand,
      ['publish', '--access', 'public', ...(dryRun ? ['--dry-run'] : [])],
      path.join(projectRoot, 'packages', directory),
    );
  }

  if (dryRun) {
    console.log(
      '\nDry run complete. No packages were published and the old scope was left untouched.',
    );
    process.exit(0);
  }

  for (const { manifest } of manifests) {
    if (!isPublished(manifest.name, manifest.version)) {
      throw new Error(`Verification failed: ${manifest.name}@${manifest.version} is not on npm.`);
    }
  }
  console.log('\nAll @tarsierjs packages are verified on npm. Cleaning up old scope...');
} else {
  console.log('Cleanup-only mode: skipping publish and verification.');
}

for (const { directory } of [...manifests].reverse()) {
  const oldName = `${oldScope}/${directory}`;
  const newName = `${newScope}/${directory}`;
  if (!isPublished(oldName, oldVersion)) {
    console.log(`Old package ${oldName}@${oldVersion} not found; skipping.`);
    continue;
  }
  console.log(`\n=== Removing ${oldName}@${oldVersion} ===`);
  if (dryRun) {
    console.log('(dry run) Would unpublish, or deprecate if unpublish is rejected.');
    continue;
  }
  try {
    await run(npmCommand, ['unpublish', `${oldName}@${oldVersion}`, '--force']);
  } catch {
    console.warn(`Unpublish failed for ${oldName}; deprecating instead.`);
    await runShell(`npm deprecate "${oldName}@${oldVersion}" "Moved to ${newName}"`);
  }
}

console.log(
  dryRun
    ? '\nDry run complete. No registry changes were made.'
    : '\nMigration complete: old @jobet1995 packages are unpublished or deprecated.',
);
