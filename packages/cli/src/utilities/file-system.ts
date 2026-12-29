// File-system helpers placeholder for project and component generators.
// TODO(Phase 3): implement these with `node:fs/promises`, including clear
// errors when a target already exists.

/**
 * Returns whether a path exists on disk.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function pathExists(path: string): Promise<boolean> {
  void path;
  throw new Error('@tarsier/cli: pathExists() is not implemented yet.');
}

/**
 * Creates a directory and any missing parents.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function ensureDirectory(path: string): Promise<void> {
  void path;
  throw new Error('@tarsier/cli: ensureDirectory() is not implemented yet.');
}

/**
 * Writes UTF-8 text to a file, creating parent directories as needed.
 *
 * @throws Error until the Phase 3 CLI is implemented.
 */
export function writeTextFile(path: string, contents: string): Promise<void> {
  void path;
  void contents;
  throw new Error('@tarsier/cli: writeTextFile() is not implemented yet.');
}
