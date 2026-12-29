// Collection definition helper for the CMS-like content layer.
import type { CollectionDefinition } from './collection-types.js';

const COLLECTION_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

function validateName(name: string): string {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new Error('@jobet1995/content: collection name must be a non-empty string.');
  }
  if (!COLLECTION_NAME_PATTERN.test(name)) {
    throw new Error(
      `@jobet1995/content: invalid collection name "${name}". Use letters, numbers, "-" or "_" (starting with a letter or number).`,
    );
  }
  return name;
}

function validateDirectory(directory: string): string {
  if (typeof directory !== 'string' || directory.trim() === '') {
    throw new Error('@jobet1995/content: collection directory must be a non-empty relative path.');
  }
  if (directory !== directory.trim()) {
    throw new Error(
      `@jobet1995/content: collection directory "${directory}" must not have leading or trailing whitespace.`,
    );
  }
  if (directory.includes('\0')) {
    throw new Error('@jobet1995/content: collection directory must not contain a null byte.');
  }
  if (/^[A-Za-z]:[\\/]/.test(directory) || /^[\\/]/.test(directory)) {
    throw new Error(
      `@jobet1995/content: collection directory "${directory}" must be relative to the content root.`,
    );
  }
  const segments = directory.split(/[\\/]+/);
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    throw new Error(
      `@jobet1995/content: collection directory "${directory}" must not contain empty, "." or ".." path segments.`,
    );
  }
  return directory;
}

/**
 * Defines a CMS-like collection of Markdown entries.
 *
 * Collection names and directories are validated eagerly so configuration
 * mistakes surface at definition time rather than during a content load.
 */
export function defineCollection<TData extends object = Readonly<Record<string, unknown>>>(
  definition: CollectionDefinition<TData>,
): CollectionDefinition<TData> {
  if (typeof definition !== 'object' || definition === null) {
    throw new Error(
      '@jobet1995/content: defineCollection() expects a collection definition object.',
    );
  }

  const name = validateName(definition.name);
  const directory = validateDirectory(definition.directory);

  if (definition.schema !== undefined) {
    if (
      typeof definition.schema !== 'object' ||
      definition.schema === null ||
      typeof definition.schema.parse !== 'function'
    ) {
      throw new Error(
        `@jobet1995/content: collection "${name}" schema must provide a parse(input) function.`,
      );
    }
    return { name, directory, schema: definition.schema };
  }

  return { name, directory };
}
