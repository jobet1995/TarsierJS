// File-system helpers for CLI commands and generators.
import { access, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** Returns whether a path exists on disk. */
export async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

/** Creates a directory and any missing parents. */
export async function ensureDirectory(directoryPath: string): Promise<void> {
  try {
    const info = await stat(directoryPath);
    if (!info.isDirectory()) {
      throw new Error(
        `Cannot create directory "${directoryPath}": a file with that name already exists.`,
      );
    }
    return;
  } catch (error) {
    if (isNotFound(error)) {
      await mkdir(directoryPath, { recursive: true });
      return;
    }
    throw error;
  }
}

/** Writes UTF-8 text to a file, creating parent directories as needed. */
export async function writeTextFile(filePath: string, contents: string): Promise<void> {
  const directory = path.dirname(filePath);
  await ensureDirectory(directory);
  try {
    const info = await stat(filePath);
    if (info.isDirectory()) {
      throw new Error(
        `Cannot write file "${filePath}": a directory with that name already exists.`,
      );
    }
  } catch (error) {
    if (!isNotFound(error)) throw error;
  }
  await writeFile(filePath, contents, 'utf8');
}

/** Reads a UTF-8 text file. */
export async function readTextFile(filePath: string): Promise<string> {
  return readFile(filePath, 'utf8');
}

/** Removes a file or directory recursively. */
export async function removePath(targetPath: string): Promise<void> {
  await rm(targetPath, { recursive: true, force: true });
}

/** Returns whether a directory exists and contains no entries. */
export async function isDirectoryEmpty(directoryPath: string): Promise<boolean> {
  try {
    const entries = await readdir(directoryPath);
    return entries.length === 0;
  } catch {
    return false;
  }
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'ENOENT'
  );
}
