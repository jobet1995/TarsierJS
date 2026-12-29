// Public types for document head and SEO metadata management.

/** Head tags Tarsier.js knows how to manage. */
export type HeadTagName = 'title' | 'meta' | 'link' | 'script' | 'style' | 'base';

/** A single document head entry. */
export interface HeadEntry {
  readonly tag: HeadTagName;
  /** Tag attributes (for example `name`, `content`, `rel`, `href`). */
  readonly attrs?: Readonly<Record<string, string>>;
  /** Text content for `title`, `style`, or inline `script` entries. */
  readonly text?: string;
  /** Deduplication key; entries with the same key resolve to a single tag. */
  readonly key?: string;
}

/** Options for `createHead`. */
export interface HeadOptions {
  /** Template for the document title; `%s` is replaced by the page title. */
  readonly titleTemplate?: string;
  /** Default title used when no `title` entry is set. */
  readonly defaultTitle?: string;
}

/** Resolved head content ready for HTML rendering. */
export interface ResolvedHead {
  readonly title: string | null;
  readonly entries: readonly HeadEntry[];
}

/** Mutable head manager for one application instance. */
export interface HeadManager {
  /** Adds or replaces an entry (matched by `key` when provided). */
  set(entry: HeadEntry): void;
  /** Removes the entry registered under `key`. */
  remove(key: string): void;
  /** Clears every entry. */
  clear(): void;
  /** Resolves the final title and deduplicated entries. */
  resolve(): ResolvedHead;
}
