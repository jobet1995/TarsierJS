// Filesystem content loader for Markdown collections.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { CollectionDefinition, ContentEntry } from '../collections/collection-types.js';
import { parseFrontmatter } from '../frontmatter/parse-frontmatter.js';
import type { LoadedCollection, LoadedContent, LoadContentOptions } from './loader-types.js';

const MARKDOWN_EXTENSIONS = new Set(['.trm', '.md']);

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function toPosixPath(value: string): string {
  return value.replace(/\\/g, '/');
}

function slugifySegment(segment: string): string {
  const normalized = segment
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const slug = normalized.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return slug === '' ? 'entry' : slug;
}

function slugFromRelativePath(relativePath: string): string {
  return relativePath
    .replace(/\.(?:trm|md)$/i, '')
    .split('/')
    .map((segment) => slugifySegment(segment))
    .join('/');
}

async function collectMarkdownFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => compareStrings(a.name, b.name));
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath)));
    } else if (entry.isFile() && MARKDOWN_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files;
}

async function loadCollection(
  rootPath: string,
  collection: CollectionDefinition<object>,
): Promise<readonly ContentEntry<object>[]> {
  const collectionDir = path.resolve(rootPath, collection.directory);
  let files: string[];

  try {
    files = await collectMarkdownFiles(collectionDir);
  } catch (error) {
    throw new Error(
      `@jobet1995/content: failed to load collection "${collection.name}" from ${collectionDir}: ${errorMessage(error)}`,
    );
  }

  files.sort((a, b) =>
    compareStrings(
      toPosixPath(path.relative(collectionDir, a)),
      toPosixPath(path.relative(collectionDir, b)),
    ),
  );

  const entries: ContentEntry<object>[] = [];
  for (const filePath of files) {
    const relativeToCollection = toPosixPath(path.relative(collectionDir, filePath));
    const relativeToRoot = toPosixPath(path.relative(rootPath, filePath));
    const displayPath = `${relativeToRoot} (${filePath})`;

    let source: string;
    try {
      source = await readFile(filePath, 'utf8');
    } catch (error) {
      throw new Error(
        `@jobet1995/content: failed to read content file ${displayPath}: ${errorMessage(error)}`,
      );
    }

    let parsed;
    try {
      parsed = parseFrontmatter(source);
    } catch (error) {
      throw new Error(
        `@jobet1995/content: failed to parse frontmatter in ${displayPath}: ${errorMessage(error)}`,
      );
    }

    let data: object = parsed.data;
    if (collection.schema !== undefined) {
      try {
        data = collection.schema.parse(parsed.data);
      } catch (error) {
        throw new Error(
          `@jobet1995/content: frontmatter schema validation failed for ${displayPath}: ${errorMessage(error)}`,
        );
      }
      if (typeof data !== 'object' || data === null) {
        throw new Error(
          `@jobet1995/content: invalid frontmatter in ${displayPath}: schema.parse() must return an object.`,
        );
      }
    }

    entries.push({
      id: relativeToCollection,
      collection: collection.name,
      slug: slugFromRelativePath(relativeToCollection),
      filePath: relativeToRoot,
      data,
      body: parsed.body,
    });
  }

  return entries;
}

/**
 * Loads every configured content collection from Markdown files (`.trm`, plus
 * `.md`) under `root`.
 */
export async function loadContent(options: LoadContentOptions): Promise<LoadedContent> {
  const rootPath = path.resolve(options.root);
  const collections = new Map<string, CollectionDefinition<object>>();
  for (const collection of options.collections) {
    if (collections.has(collection.name)) {
      throw new Error(
        `@jobet1995/content: duplicate collection name "${collection.name}" in loadContent().`,
      );
    }
    collections.set(collection.name, collection);
  }

  const loaded: Record<string, LoadedCollection<object>> = {};
  for (const collection of collections.values()) {
    const entries = await loadCollection(rootPath, collection);
    loaded[collection.name] = { definition: collection, entries };
  }

  return {
    root: options.root,
    collections: loaded as unknown as Readonly<Record<string, LoadedCollection>>,
  };
}
