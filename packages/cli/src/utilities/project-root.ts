// Shared helpers for Vite-powered CLI commands.
import { stat } from 'node:fs/promises';
import path from 'node:path';
import type * as Vite from 'vite';
import type { tarsierCompilerPlugin as TarsierCompilerPlugin } from '@tarsierjs/compiler/vite';

export async function resolveProjectRoot(directory: string, cwd: string): Promise<string> {
  const root = path.resolve(cwd, directory);
  try {
    const info = await stat(root);
    if (!info.isDirectory()) {
      throw new Error(`Project root "${root}" is not a directory.`);
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Project root')) throw error;
    throw new Error(`Project directory "${root}" does not exist.`);
  }
  return root;
}

export async function loadVite(): Promise<typeof Vite> {
  try {
    return await import('vite');
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(
      `@tarsierjs/cli: failed to load Vite. Install "vite" to use this command. (${detail})`,
    );
  }
}

export async function loadTarsierVitePlugin(): Promise<typeof TarsierCompilerPlugin> {
  try {
    const module = await import('@tarsierjs/compiler/vite');
    return module.tarsierCompilerPlugin;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(
      `@tarsierjs/cli: failed to load the Tarsier Vite plugin from "@tarsierjs/compiler/vite". (${detail})`,
    );
  }
}
