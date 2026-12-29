// Browser-side content pipeline for the CMS example.
//
// Vite imports the `.trm` sources as raw strings (`?raw`), and @tarsierjs/content
// parses frontmatter, validates schemas, compiles Markdown, and builds a search
// index. For Node/build-time loading from disk, use `loadContent` instead.
import {
  buildSearchIndex,
  compileMarkdown,
  defineCollection,
  parseFrontmatter,
  type CollectionDefinition,
  type CollectionSchema,
  type ContentEntry,
  type LoadedContent,
  type MarkdownHeading,
  type SearchIndex,
  type SearchResult,
} from '@tarsierjs/content';

import authorJobetSource from '../content/authors/jobet.trm?raw';
import aboutSource from '../content/pages/about.trm?raw';
import fineGrainedSource from '../content/posts/fine-grained-reactivity.trm?raw';
import helloTarsierSource from '../content/posts/hello-tarsier.trm?raw';

export type PostData = {
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly author: string;
  readonly tags: readonly string[];
  readonly draft: boolean;
};

export type PageData = {
  readonly title: string;
  readonly description: string;
  readonly draft: boolean;
};

export type AuthorData = {
  readonly name: string;
  readonly role: string;
};

export interface CompiledEntry<TData extends object> extends ContentEntry<TData> {
  readonly html: string;
  readonly headings: readonly MarkdownHeading[];
}

export type CompiledPost = CompiledEntry<PostData>;
export type CompiledPage = CompiledEntry<PageData>;

function readRecord(input: unknown): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error('Expected frontmatter to be a mapping.');
  }
  return input as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Expected frontmatter field "${key}" to be a non-empty string.`);
  }
  return value.trim();
}

function readBoolean(record: Record<string, unknown>, key: string): boolean {
  return record[key] === true;
}

function readStringList(record: Record<string, unknown>, key: string): readonly string[] {
  const value = record[key];
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string');
}

const postSchema: CollectionSchema<PostData> = {
  parse(input) {
    const record = readRecord(input);
    return {
      title: readString(record, 'title'),
      description: readString(record, 'description'),
      date: readString(record, 'date'),
      author: readString(record, 'author'),
      tags: readStringList(record, 'tags'),
      draft: readBoolean(record, 'draft'),
    };
  },
};

const pageSchema: CollectionSchema<PageData> = {
  parse(input) {
    const record = readRecord(input);
    return {
      title: readString(record, 'title'),
      description: readString(record, 'description'),
      draft: readBoolean(record, 'draft'),
    };
  },
};

const authorSchema: CollectionSchema<AuthorData> = {
  parse(input) {
    const record = readRecord(input);
    return {
      name: readString(record, 'name'),
      role: readString(record, 'role'),
    };
  },
};

export const postCollection: CollectionDefinition<PostData> = defineCollection<PostData>({
  name: 'posts',
  directory: 'posts',
  schema: postSchema,
});

export const pageCollection: CollectionDefinition<PageData> = defineCollection<PageData>({
  name: 'pages',
  directory: 'pages',
  schema: pageSchema,
});

export const authorCollection: CollectionDefinition<AuthorData> = defineCollection<AuthorData>({
  name: 'authors',
  directory: 'authors',
  schema: authorSchema,
});

function slugFromPath(filePath: string): string {
  return filePath
    .replace(/\.(?:trm|md)$/i, '')
    .split('/')
    .map((segment) =>
      segment
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
    )
    .filter((segment) => segment.length > 0)
    .join('/');
}

function createEntry<TData extends object>(
  definition: CollectionDefinition<TData>,
  filePath: string,
  source: string,
): ContentEntry<TData> {
  const parsed = parseFrontmatter(source);
  const schema = definition.schema;
  const data = schema === undefined ? (parsed.data as unknown as TData) : schema.parse(parsed.data);
  const prefix = `${definition.directory}/`;
  const id = filePath.startsWith(prefix) ? filePath.slice(prefix.length) : filePath;

  return {
    id,
    collection: definition.name,
    slug: slugFromPath(id),
    filePath,
    data,
    body: parsed.body,
  };
}

function compileEntry<TData extends object>(entry: ContentEntry<TData>): CompiledEntry<TData> {
  const compiled = compileMarkdown(entry.body);
  return { ...entry, html: compiled.html, headings: compiled.headings };
}

const postEntries: readonly ContentEntry<PostData>[] = [
  createEntry(postCollection, 'posts/hello-tarsier.trm', helloTarsierSource),
  createEntry(postCollection, 'posts/fine-grained-reactivity.trm', fineGrainedSource),
];

const aboutEntry = createEntry(pageCollection, 'pages/about.trm', aboutSource);
const pageEntries: readonly ContentEntry<PageData>[] = [aboutEntry];

const authorEntries: readonly ContentEntry<AuthorData>[] = [
  createEntry(authorCollection, 'authors/jobet.trm', authorJobetSource),
];

const authorsById = new Map(authorEntries.map((entry) => [entry.slug, entry.data] as const));

export function authorName(authorId: string): string {
  return authorsById.get(authorId)?.name ?? authorId;
}

export const posts: readonly CompiledPost[] = [...postEntries]
  .filter((entry) => !entry.data.draft)
  .sort((left, right) => right.data.date.localeCompare(left.data.date))
  .map((entry) => compileEntry(entry));

export const aboutPage: CompiledPage | null = aboutEntry.data.draft
  ? null
  : compileEntry(aboutEntry);

const loadedContent: LoadedContent = {
  root: 'content',
  collections: {
    posts: { definition: postCollection, entries: postEntries },
    pages: { definition: pageCollection, entries: pageEntries },
    authors: { definition: authorCollection, entries: authorEntries },
  },
};

const searchIndex: SearchIndex = await buildSearchIndex(loadedContent, {
  collections: ['posts'],
  includeBody: true,
});

export function searchPosts(query: string, limit = 5): readonly SearchResult[] {
  return searchIndex.search(query, limit);
}
