// Frontmatter parser for Markdown documents.
import { parseYamlMapping } from './yaml-parser.js';
import type { FrontmatterData, ParsedFrontmatter } from './frontmatter-types.js';

interface LineSlice {
  readonly end: number;
  readonly next: number;
  readonly hasBreak: boolean;
}

function readLine(source: string, start: number): LineSlice {
  let i = start;
  while (i < source.length) {
    const code = source.charCodeAt(i);
    if (code === 10) {
      return { end: i, next: i + 1, hasBreak: true };
    }
    if (code === 13) {
      if (source.charCodeAt(i + 1) === 10) {
        return { end: i, next: i + 2, hasBreak: true };
      }
      return { end: i, next: i + 1, hasBreak: true };
    }
    i++;
  }
  return { end: source.length, next: source.length, hasBreak: false };
}

function isClosingDelimiter(line: string): boolean {
  return /^(?:---|\.\.\.)[ \t]*$/.test(line);
}

/**
 * Splits a Markdown document into frontmatter data and body.
 *
 * The frontmatter block must start at the beginning of the document with a
 * `---` line and end with another `---` (or `...`) line. When no block is
 * present, `data` is an empty object and `body` is the original source.
 */
export function parseFrontmatter<TData extends object = FrontmatterData>(
  source: string,
): ParsedFrontmatter<TData> {
  const opening = /^---[ \t]*(?:\r\n|\n|\r)/.exec(source);
  if (!opening) {
    return { data: {} as TData, body: source, raw: '' };
  }

  const contentStart = opening[0].length;
  let cursor = contentStart;
  let rawEnd = -1;
  let bodyStart = -1;

  while (cursor < source.length) {
    const line = readLine(source, cursor);
    const text = source.slice(cursor, line.end);
    if (isClosingDelimiter(text)) {
      rawEnd = cursor;
      bodyStart = line.next;
      break;
    }
    if (!line.hasBreak) break;
    cursor = line.next;
  }

  if (rawEnd === -1 || bodyStart === -1) {
    throw new Error(
      'Malformed frontmatter at line 1: missing closing "---" delimiter for frontmatter block.',
    );
  }

  let raw = source.slice(contentStart, rawEnd);
  raw = raw.replace(/(?:\r\n|\n|\r)$/, '');
  const body = source.slice(bodyStart);
  const data = parseYamlMapping(raw, 2) as TData;

  return { data, body, raw };
}
