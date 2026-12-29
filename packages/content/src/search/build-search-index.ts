// Deterministic, dependency-light full-text search index for loaded content.
import { compileMarkdown } from '../markdown/compile-markdown.js';
import type { LoadedContent } from '../loader/loader-types.js';
import type {
  SearchDocument,
  SearchIndex,
  SearchOptions,
  SearchResult,
  SerializedSearchIndex,
} from './search-types.js';

interface IndexRecordInput {
  readonly document: SearchDocument;
  readonly headings: readonly string[];
}

interface PreparedEntry extends IndexRecordInput {
  readonly titleTokens: ReadonlyMap<string, number>;
  readonly headingTokens: ReadonlyMap<string, number>;
  readonly tagTokens: ReadonlyMap<string, number>;
  readonly bodyTokens: ReadonlyMap<string, number>;
  readonly normalizedTitle: string;
  readonly normalizedHeadings: string;
  readonly normalizedTags: string;
  readonly normalizedBody: string;
  readonly excerptSource: string;
}

const TITLE_WEIGHT = 12;
const HEADING_WEIGHT = 5;
const TAG_WEIGHT = 4;
const BODY_WEIGHT = 1;
const MAX_EXCERPT_LENGTH = 160;
const DEFAULT_LIMIT = 10;

function compareStrings(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function cloneDocument(document: SearchDocument): SearchDocument {
  return {
    id: document.id,
    collection: document.collection,
    slug: document.slug,
    title: document.title,
    body: document.body,
    tags: [...document.tags],
  };
}

function tokenize(text: string): readonly string[] {
  const normalized = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
}

function countTokens(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokenize(text)) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

function markdownToPlainText(body: string): string {
  let text = body.replace(/\r\n?/g, '\n');
  text = text.replace(/```[^\n]*\n([\s\S]*?)```/g, '$1');
  text = text.replace(/~~~[^\n]*\n([\s\S]*?)~~~/g, '$1');
  text = text.replace(/`([^`]*)`/g, '$1');
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  text = text.replace(/^ {0,3}#{1,6}[ \t]+/gm, '');
  text = text.replace(/^ {0,3}>[ \t]?/gm, '');
  text = text.replace(/^[ \t]*(?:[-+*]|\d+[.)])[ \t]+/gm, '');
  text = text.replace(/[*_~]+/g, '');
  text = text.replace(/<[^>]+>/g, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

function prepareEntry(record: IndexRecordInput, includeBody: boolean): PreparedEntry {
  const document = cloneDocument(record.document);
  const headings = [...record.headings];
  const plainBody = markdownToPlainText(document.body);
  return {
    document,
    headings,
    titleTokens: countTokens(document.title),
    headingTokens: countTokens(headings.join(' ')),
    tagTokens: countTokens(document.tags.join(' ')),
    bodyTokens: includeBody ? countTokens(document.body) : new Map<string, number>(),
    normalizedTitle: tokenize(document.title).join(' '),
    normalizedHeadings: tokenize(headings.join(' ')).join(' '),
    normalizedTags: tokenize(document.tags.join(' ')).join(' '),
    normalizedBody: includeBody ? tokenize(document.body).join(' ') : '',
    excerptSource: plainBody !== '' ? plainBody : document.title,
  };
}

function fieldScore(tokens: ReadonlyMap<string, number>, term: string): number {
  const count = tokens.get(term) ?? 0;
  return count === 0 ? 0 : 1 + Math.log2(count);
}

function scoreEntry(entry: PreparedEntry, terms: readonly string[], phrase: string): number {
  let score = 0;
  for (const term of terms) {
    score += TITLE_WEIGHT * fieldScore(entry.titleTokens, term);
    score += HEADING_WEIGHT * fieldScore(entry.headingTokens, term);
    score += TAG_WEIGHT * fieldScore(entry.tagTokens, term);
    score += BODY_WEIGHT * fieldScore(entry.bodyTokens, term);
  }
  if (terms.length > 1) {
    if (entry.normalizedTitle.includes(phrase)) score += 6;
    else if (entry.normalizedHeadings.includes(phrase)) score += 3;
    else if (entry.normalizedTags.includes(phrase)) score += 2;
    else if (entry.normalizedBody.includes(phrase)) score += 1;
  }
  return score;
}

function buildExcerpt(
  entry: PreparedEntry,
  terms: readonly string[],
  includeBody: boolean,
): string {
  if (!includeBody) return entry.document.title;
  const source = entry.excerptSource;
  if (source === '') return entry.document.title;
  const lowerSource = source.toLowerCase();
  let matchIndex = -1;
  let matchedLength = 0;

  for (const term of terms) {
    const index = lowerSource.indexOf(term);
    if (index !== -1 && (matchIndex === -1 || index < matchIndex)) {
      matchIndex = index;
      matchedLength = term.length;
    }
  }

  if (matchIndex === -1) {
    const titleLower = entry.document.title.toLowerCase();
    const titleHasTerm = terms.some((term) => titleLower.includes(term));
    const prefix = titleHasTerm && entry.document.title !== '' ? `${entry.document.title}: ` : '';
    const snippetSource = `${prefix}${source}`;
    if (snippetSource.length <= MAX_EXCERPT_LENGTH) return snippetSource;
    const cut = snippetSource.slice(0, MAX_EXCERPT_LENGTH);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > MAX_EXCERPT_LENGTH * 0.5 ? cut.slice(0, lastSpace) : cut).trimEnd()}...`;
  }

  let start = Math.max(0, matchIndex - Math.floor(MAX_EXCERPT_LENGTH / 3));
  let end = Math.min(source.length, start + MAX_EXCERPT_LENGTH);
  if (end - start < MAX_EXCERPT_LENGTH) {
    start = Math.max(0, end - MAX_EXCERPT_LENGTH);
  }
  if (start > 0) {
    const nextSpace = source.indexOf(' ', start);
    if (nextSpace !== -1 && nextSpace < matchIndex) start = nextSpace + 1;
  }
  if (end < source.length) {
    const lastSpace = source.lastIndexOf(' ', end);
    if (lastSpace > Math.max(start, matchIndex + matchedLength)) end = lastSpace;
  }

  let excerpt = source.slice(start, end).trim();
  if (start > 0) excerpt = `...${excerpt}`;
  if (end < source.length) excerpt = `${excerpt}...`;
  return excerpt;
}

function compareDocuments(a: SearchDocument, b: SearchDocument): number {
  return (
    compareStrings(a.collection, b.collection) ||
    compareStrings(a.id, b.id) ||
    compareStrings(a.slug, b.slug)
  );
}

function createSearchIndex(
  records: readonly IndexRecordInput[],
  includeBody: boolean,
): SearchIndex {
  const sortedRecords = [...records].sort((a, b) => compareDocuments(a.document, b.document));
  const entries = sortedRecords.map((record) => prepareEntry(record, includeBody));

  const snapshot = (): SerializedSearchIndex => ({
    version: 1,
    includeBody,
    documents: entries.map((entry) => ({
      document: cloneDocument(entry.document),
      headings: [...entry.headings],
    })),
  });

  const index: SearchIndex = {
    get size(): number {
      return entries.length;
    },
    search(query: string, limit?: number): readonly SearchResult[] {
      const allTerms = tokenize(query);
      if (allTerms.length === 0) return [];
      const maxResults = limit === undefined ? DEFAULT_LIMIT : Math.max(0, Math.floor(limit));
      if (maxResults === 0) return [];

      const terms = [...new Set(allTerms)];
      const phrase = allTerms.join(' ');
      const scored: { readonly entry: PreparedEntry; readonly score: number }[] = [];
      for (const entry of entries) {
        const score = scoreEntry(entry, terms, phrase);
        if (score > 0) scored.push({ entry, score });
      }
      scored.sort(
        (a, b) =>
          b.score - a.score ||
          compareStrings(a.entry.document.collection, b.entry.document.collection) ||
          compareStrings(a.entry.document.id, b.entry.document.id),
      );

      return scored.slice(0, maxResults).map(({ entry, score }) => ({
        document: cloneDocument(entry.document),
        score,
        excerpt: buildExcerpt(entry, terms, includeBody),
      }));
    },
    documents(): readonly SearchDocument[] {
      return entries.map((entry) => cloneDocument(entry.document));
    },
    serialize(): string {
      return JSON.stringify(snapshot());
    },
    toJSON(): SerializedSearchIndex {
      return snapshot();
    },
  };

  return index;
}

function normalizeDocument(value: unknown): SearchDocument {
  if (!isRecord(value)) {
    throw new Error('@jobet1995/content: invalid serialized search index document.');
  }
  const rawTags = value['tags'];
  const tags: string[] = [];
  if (Array.isArray(rawTags)) {
    for (const tag of rawTags) {
      if (typeof tag === 'string') tags.push(tag);
    }
  }
  return {
    id: stringValue(value['id']),
    collection: stringValue(value['collection']),
    slug: stringValue(value['slug']),
    title: stringValue(value['title']),
    body: stringValue(value['body']),
    tags,
  };
}

/**
 * Restores a search index previously produced by `index.serialize()` or
 * `JSON.stringify(index)`.
 */
export function restoreSearchIndex(serialized: string | SerializedSearchIndex): SearchIndex {
  let value: unknown;
  if (typeof serialized === 'string') {
    try {
      value = JSON.parse(serialized) as unknown;
    } catch (error) {
      throw new Error(
        `@jobet1995/content: invalid serialized search index: ${errorMessage(error)}`,
      );
    }
  } else {
    value = serialized;
  }

  if (!isRecord(value) || !Array.isArray(value['documents'])) {
    throw new Error(
      '@jobet1995/content: invalid serialized search index: expected an object with a documents array.',
    );
  }

  const includeBody = typeof value['includeBody'] === 'boolean' ? value['includeBody'] : true;
  const records: IndexRecordInput[] = [];
  for (const item of value['documents']) {
    if (isRecord(item) && 'document' in item) {
      const rawHeadings = item['headings'];
      const headings: string[] = [];
      if (Array.isArray(rawHeadings)) {
        for (const heading of rawHeadings) {
          if (typeof heading === 'string') headings.push(heading);
        }
      }
      records.push({ document: normalizeDocument(item['document']), headings });
    } else {
      records.push({ document: normalizeDocument(item), headings: [] });
    }
  }

  return createSearchIndex(records, includeBody);
}

/**
 * Builds a deterministic full-text search index from loaded content.
 *
 * Passing a serialized index (or JSON string) restores it instead; this keeps
 * static build output loadable through the same entry point.
 */
export function buildSearchIndex(
  content: LoadedContent,
  options?: SearchOptions,
): Promise<SearchIndex>;
export function buildSearchIndex(serialized: string | SerializedSearchIndex): Promise<SearchIndex>;
export async function buildSearchIndex(
  contentOrSerialized: LoadedContent | string | SerializedSearchIndex,
  options?: SearchOptions,
): Promise<SearchIndex> {
  if (typeof contentOrSerialized === 'string') {
    return restoreSearchIndex(contentOrSerialized);
  }
  if (
    isRecord(contentOrSerialized) &&
    !('collections' in contentOrSerialized) &&
    Array.isArray(contentOrSerialized['documents'])
  ) {
    return restoreSearchIndex(contentOrSerialized as unknown as SerializedSearchIndex);
  }

  const content = contentOrSerialized as LoadedContent;
  const includeBody = options?.includeBody ?? true;
  const requested = options?.collections;
  const allowed = requested ? new Set(requested) : null;
  const records: IndexRecordInput[] = [];

  for (const [collectionName, collection] of Object.entries(content.collections)) {
    if (!collection) continue;
    if (allowed && !allowed.has(collectionName)) continue;
    for (const entry of collection.entries) {
      const compiled = compileMarkdown(entry.body);
      const data = entry.data as Readonly<Record<string, unknown>>;
      const rawTitle = data['title'];
      const headings = compiled.headings.map((heading) => heading.text);
      const title =
        typeof rawTitle === 'string' && rawTitle.trim() !== ''
          ? rawTitle.trim()
          : (compiled.headings.find((heading) => heading.depth === 1)?.text ?? entry.slug);
      const rawTags = data['tags'];
      const tags: string[] = [];
      if (Array.isArray(rawTags)) {
        for (const tag of rawTags) {
          if (typeof tag === 'string' && tag.trim() !== '') tags.push(tag.trim());
        }
      } else if (typeof rawTags === 'string' && rawTags.trim() !== '') {
        tags.push(rawTags.trim());
      }

      records.push({
        document: {
          id: entry.id,
          collection: entry.collection !== '' ? entry.collection : collectionName,
          slug: entry.slug,
          title,
          body: entry.body,
          tags,
        },
        headings,
      });
    }
  }

  return createSearchIndex(records, includeBody);
}
