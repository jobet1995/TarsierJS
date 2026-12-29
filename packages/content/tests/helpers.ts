import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function createTempRoot(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), 'tarsier-content-'));
}

export async function writeContentFile(
  root: string,
  relativePath: string,
  contents: string,
): Promise<void> {
  const fullPath = path.join(root, relativePath);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, contents, 'utf8');
}

export async function removeTempRoot(root: string): Promise<void> {
  await rm(root, { recursive: true, force: true });
}
