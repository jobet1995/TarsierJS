// A small, dependency-free YAML subset parser for Markdown frontmatter.
//
// Supported constructs cover common frontmatter: top-level mappings, nested
// mappings, block sequences (`- item`), inline arrays/objects, quoted strings,
// numbers, booleans, null, comments, and blank lines. Malformed input throws an
// error that includes the source line number.

interface YamlLine {
  readonly indent: number;
  readonly text: string;
  readonly line: number;
}

interface ParserState {
  readonly lines: readonly YamlLine[];
  index: number;
}

const NUMBER_PATTERN = /^[+-]?(?:(?:0|[1-9]\d*)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

function yamlError(line: number, message: string): Error {
  return new Error(`Malformed frontmatter at line ${line}: ${message}`);
}

function isSequenceLine(text: string): boolean {
  return /^-(?:[ \t]|$)/.test(text);
}

function isQuoteStart(input: string, index: number): boolean {
  if (index === 0) return true;
  const previous = input[index - 1];
  return (
    previous === ' ' ||
    previous === '\t' ||
    previous === '[' ||
    previous === '{' ||
    previous === ',' ||
    previous === ':'
  );
}

function stripComment(input: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i] ?? '';
    if (quote === '"') {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"') quote = null;
      continue;
    }
    if (quote === "'") {
      if (ch === "'") {
        if (input[i + 1] === "'") {
          i++;
          continue;
        }
        quote = null;
      }
      continue;
    }
    if ((ch === '"' || ch === "'") && isQuoteStart(input, i)) {
      quote = ch;
      continue;
    }
    if (ch === '#' && (i === 0 || /\s/.test(input[i - 1] ?? ''))) {
      return input.slice(0, i);
    }
  }
  return input;
}

function findMappingColon(input: string): number {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i] ?? '';
    if (quote === '"') {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"') quote = null;
      continue;
    }
    if (quote === "'") {
      if (ch === "'") {
        if (input[i + 1] === "'") {
          i++;
          continue;
        }
        quote = null;
      }
      continue;
    }
    if ((ch === '"' || ch === "'") && isQuoteStart(input, i)) {
      quote = ch;
      continue;
    }
    if (ch === ':') return i;
  }
  return -1;
}

function parseQuotedString(text: string, line: number): string {
  const quote = text[0];
  if (quote !== '"' && quote !== "'") {
    throw yamlError(line, 'expected a quoted string');
  }

  let result = '';
  let i = 1;
  while (i < text.length) {
    const ch = text[i] ?? '';
    if (quote === "'") {
      if (ch === "'") {
        if (text[i + 1] === "'") {
          result += "'";
          i += 2;
          continue;
        }
        if (text.slice(i + 1).trim() !== '') {
          throw yamlError(line, 'unexpected content after quoted string');
        }
        return result;
      }
      result += ch;
      i++;
      continue;
    }

    if (ch === '"') {
      if (text.slice(i + 1).trim() !== '') {
        throw yamlError(line, 'unexpected content after quoted string');
      }
      return result;
    }
    if (ch === '\\') {
      const next = text[i + 1];
      if (next === undefined) {
        throw yamlError(line, 'unterminated escape sequence in quoted string');
      }
      switch (next) {
        case 'n':
          result += '\n';
          i += 2;
          break;
        case 'r':
          result += '\r';
          i += 2;
          break;
        case 't':
          result += '\t';
          i += 2;
          break;
        case 'b':
          result += '\b';
          i += 2;
          break;
        case 'f':
          result += '\f';
          i += 2;
          break;
        case '"':
          result += '"';
          i += 2;
          break;
        case "'":
          result += "'";
          i += 2;
          break;
        case '\\':
          result += '\\';
          i += 2;
          break;
        case '/':
          result += '/';
          i += 2;
          break;
        case 'u': {
          const hex = text.slice(i + 2, i + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            throw yamlError(line, 'invalid unicode escape sequence in quoted string');
          }
          result += String.fromCharCode(Number.parseInt(hex, 16));
          i += 6;
          break;
        }
        default:
          throw yamlError(line, `unsupported escape sequence "\\${next}" in quoted string`);
      }
      continue;
    }
    result += ch;
    i++;
  }

  throw yamlError(line, 'unterminated quoted string');
}

function splitTopLevel(input: string, separator: string, line: number, context: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i] ?? '';
    if (quote === '"') {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"') quote = null;
      continue;
    }
    if (quote === "'") {
      if (ch === "'") {
        if (input[i + 1] === "'") {
          i++;
          continue;
        }
        quote = null;
      }
      continue;
    }
    if ((ch === '"' || ch === "'") && isQuoteStart(input, i)) {
      quote = ch;
      continue;
    }
    if (ch === '[' || ch === '{') {
      depth++;
      continue;
    }
    if (ch === ']' || ch === '}') {
      depth--;
      if (depth < 0) {
        throw yamlError(line, `unexpected "${ch}" in inline ${context}`);
      }
      continue;
    }
    if (ch === separator && depth === 0) {
      parts.push(input.slice(start, i));
      start = i + 1;
    }
  }

  if (quote !== null) {
    throw yamlError(line, 'unterminated quoted string');
  }
  if (depth !== 0) {
    throw yamlError(line, `unterminated nested structure in inline ${context}`);
  }
  parts.push(input.slice(start));
  return parts;
}

function findMatchingClose(
  text: string,
  open: '[' | '{',
  close: ']' | '}',
  line: number,
  context: string,
): number {
  let depth = 0;
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? '';
    if (quote === '"') {
      if (ch === '\\') {
        i++;
        continue;
      }
      if (ch === '"') quote = null;
      continue;
    }
    if (quote === "'") {
      if (ch === "'") {
        if (text[i + 1] === "'") {
          i++;
          continue;
        }
        quote = null;
      }
      continue;
    }
    if ((ch === '"' || ch === "'") && isQuoteStart(text, i)) {
      quote = ch;
      continue;
    }
    if (ch === '[' || ch === '{') {
      depth++;
      continue;
    }
    if (ch === ']' || ch === '}') {
      depth--;
      if (depth === 0) {
        if (ch !== close || text[0] !== open) {
          throw yamlError(line, `mismatched brackets in inline ${context}`);
        }
        return i;
      }
      if (depth < 0) {
        throw yamlError(line, `unexpected "${ch}" in inline ${context}`);
      }
    }
  }
  throw yamlError(line, `unterminated inline ${context}`);
}

function parseFlowArray(text: string, line: number): unknown[] {
  const close = findMatchingClose(text, '[', ']', line, 'array');
  if (text.slice(close + 1).trim() !== '') {
    throw yamlError(line, 'unexpected content after inline array');
  }
  const inner = text.slice(1, close);
  if (inner.trim() === '') return [];

  const parts = splitTopLevel(inner, ',', line, 'array');
  const values: unknown[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed === '') {
      throw yamlError(line, 'empty item in inline array');
    }
    values.push(parseInlineValue(trimmed, line));
  }
  return values;
}

function parseFlowObject(text: string, line: number): Record<string, unknown> {
  const close = findMatchingClose(text, '{', '}', line, 'object');
  if (text.slice(close + 1).trim() !== '') {
    throw yamlError(line, 'unexpected content after inline object');
  }
  const inner = text.slice(1, close);
  if (inner.trim() === '') return {};

  const result: Record<string, unknown> = {};
  const parts = splitTopLevel(inner, ',', line, 'object');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed === '') {
      throw yamlError(line, 'empty entry in inline object');
    }
    const colon = findMappingColon(trimmed);
    if (colon === -1) {
      throw yamlError(line, 'expected "key: value" in inline object');
    }
    const key = parseKey(trimmed.slice(0, colon), line);
    const valueText = trimmed.slice(colon + 1).trim();
    if (Object.prototype.hasOwnProperty.call(result, key)) {
      throw yamlError(line, `duplicate key "${key}"`);
    }
    result[key] = valueText === '' ? null : parseInlineValue(valueText, line);
  }
  return result;
}

function parseInlineValue(raw: string, line: number): unknown {
  const text = stripComment(raw).trim();
  if (text === '') return null;

  const first = text[0];
  if (first === '"' || first === "'") {
    return parseQuotedString(text, line);
  }
  if (first === '[') return parseFlowArray(text, line);
  if (first === '{') return parseFlowObject(text, line);

  if (/^true$/i.test(text)) return true;
  if (/^false$/i.test(text)) return false;
  if (/^(?:null|~)$/i.test(text)) return null;

  if (NUMBER_PATTERN.test(text)) {
    const value = Number(text);
    if (Number.isFinite(value)) return value;
  }

  return text;
}

function parseKey(raw: string, line: number): string {
  const trimmed = raw.trim();
  if (trimmed === '') {
    throw yamlError(line, 'empty mapping key');
  }
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    return parseQuotedString(trimmed, line);
  }
  return trimmed;
}

function normalizeLines(raw: string, firstLine: number): YamlLine[] {
  const rawLines = raw.split(/\r\n|\n|\r/);
  const lines: YamlLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const original = rawLines[i] ?? '';
    const lineNumber = firstLine + i;
    const leadingMatch = /^[ \t]*/.exec(original);
    const leading = leadingMatch ? leadingMatch[0] : '';
    if (leading.includes('\t')) {
      throw yamlError(lineNumber, 'tabs are not allowed for indentation');
    }
    const indent = leading.length;
    const text = original.slice(indent).trimEnd();
    if (text === '' || text.startsWith('#')) continue;
    lines.push({ indent, text, line: lineNumber });
  }

  return lines;
}

function parseBlock(state: ParserState, indent: number): unknown {
  const line = state.lines[state.index];
  if (!line) throw yamlError(1, 'unexpected end of frontmatter');
  if (isSequenceLine(line.text)) return parseSequence(state, indent);
  return parseMapping(state, indent);
}

function parseSequence(state: ParserState, indent: number): unknown[] {
  const items: unknown[] = [];

  while (state.index < state.lines.length) {
    const line = state.lines[state.index];
    if (!line) break;
    if (line.indent < indent) break;
    if (line.indent > indent) {
      throw yamlError(line.line, 'unexpected indentation');
    }
    if (!isSequenceLine(line.text)) break;

    const itemText = stripComment(line.text.slice(1)).trim();
    state.index++;

    if (itemText === '') {
      const next = state.lines[state.index];
      if (next && next.indent > indent) {
        items.push(parseBlock(state, next.indent));
      } else {
        items.push(null);
      }
      continue;
    }

    items.push(parseInlineValue(itemText, line.line));

    const following = state.lines[state.index];
    if (following && following.indent > indent) {
      throw yamlError(following.line, 'unexpected indentation');
    }
  }

  return items;
}

function parseMapping(state: ParserState, indent: number): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  while (state.index < state.lines.length) {
    const line = state.lines[state.index];
    if (!line) break;
    if (line.indent < indent) break;
    if (line.indent > indent) {
      throw yamlError(line.line, 'unexpected indentation');
    }
    if (isSequenceLine(line.text)) {
      throw yamlError(line.line, 'unexpected list item in mapping');
    }

    const colon = findMappingColon(line.text);
    if (colon === -1) {
      throw yamlError(line.line, 'expected "key: value"');
    }
    const key = parseKey(line.text.slice(0, colon), line.line);
    const rawValue = stripComment(line.text.slice(colon + 1)).trim();
    state.index++;

    if (Object.prototype.hasOwnProperty.call(result, key)) {
      throw yamlError(line.line, `duplicate key "${key}"`);
    }

    if (rawValue === '') {
      const next = state.lines[state.index];
      if (next && next.indent > indent) {
        result[key] = parseBlock(state, next.indent);
      } else if (next && next.indent === indent && isSequenceLine(next.text)) {
        result[key] = parseSequence(state, indent);
      } else {
        result[key] = null;
      }
    } else {
      result[key] = parseInlineValue(rawValue, line.line);
    }
  }

  return result;
}

/**
 * Parses a YAML frontmatter block whose first line is `firstLine` in the source
 * file. The top-level value must be a mapping.
 */
export function parseYamlMapping(raw: string, firstLine: number): Record<string, unknown> {
  const lines = normalizeLines(raw, firstLine);
  if (lines.length === 0) return {};

  const first = lines[0];
  if (!first) return {};
  if (first.indent !== 0) {
    throw yamlError(first.line, 'top-level frontmatter must not be indented');
  }
  if (isSequenceLine(first.text)) {
    throw yamlError(first.line, 'frontmatter must be a key/value mapping');
  }

  const state: ParserState = { lines, index: 0 };
  const result = parseMapping(state, 0);
  if (state.index < lines.length) {
    const leftover = lines[state.index];
    if (leftover) {
      throw yamlError(leftover.line, 'unexpected content in frontmatter');
    }
  }
  return result;
}
