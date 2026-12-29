// Generates a fresh default Tarsier.js project (folder structure + default
// template files) and starts it with Vite. Run through `npm start`.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const starterDirectory = path.join(projectRoot, 'default-app');
const templates = ['basic', 'minimal', 'router'];
const requestedTemplate = process.env.TARSIER_TEMPLATE ?? 'basic';

if (!templates.includes(requestedTemplate)) {
  console.error(
    `Unknown TARSIER_TEMPLATE "${requestedTemplate}". Available templates: ${templates.join(', ')}.`,
  );
  process.exit(1);
}

let generateProject;
try {
  ({ generateProject } = await import('../packages/cli/dist/index.js'));
} catch (error) {
  console.error(
    `Unable to load the built @jobet1995/cli generator. Run "npm run build" first. (${error instanceof Error ? error.message : String(error)})`,
  );
  process.exit(1);
}

await generateProject({
  name: 'tarsier-default-app',
  directory: starterDirectory,
  template: requestedTemplate,
  force: true,
});

console.log(`Generated Tarsier.js ${requestedTemplate} project in default-app/`);
console.log('  public/favicon.svg');
console.log('  src/main.trx, src/app.trx, src/styles.css');
if (requestedTemplate === 'basic') {
  console.log('  src/components/Counter.trs');
  console.log('  src/routes/');
} else if (requestedTemplate === 'router') {
  console.log('  src/components/NavBar.trs');
  console.log('  src/routes/HomePage.trs, src/routes/AboutPage.trs');
} else {
  console.log('  src/components/, src/routes/');
}
console.log('Starting Vite dev server...');

const viteBin = path.join(projectRoot, 'node_modules', 'vite', 'bin', 'vite.js');
const child = spawn(process.execPath, [viteBin, starterDirectory, ...process.argv.slice(2)], {
  cwd: projectRoot,
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error(`Failed to start Vite: ${error.message}`);
  process.exitCode = 1;
});

child.on('exit', (code, signal) => {
  if (code !== null) {
    process.exitCode = code;
    return;
  }
  process.exitCode = signal === 'SIGINT' || signal === 'SIGTERM' ? 0 : 1;
});
