// Dependency-free Markdown compiler for content collections.
//
// The compiler targets the Markdown features used by CMS content: ATX/setext
// headings with stable slugs, paragraphs, emphasis, inline code, fenced code
// blocks, links/images, lists, blockquotes, line breaks, tables, task lists,
// and strikethrough. Raw HTML is escaped unless `allowHtml` is explicitly set.
import type { CompiledMarkdown, MarkdownHeading, MarkdownOptions } from './markdown-types.js';

interface CompileContext {
  readonly allowHtml: boolean;
  readonly gfm: boolean;
  readonly headings: MarkdownHeading[];
  readonly usedSlugs: Set<string>;
}

interface HeadingMatch {
  readonly depth: 1 | 2 | 3 | 4 | 5 | 6;
  readonly text: string;
}

interface FenceMatch {
  readonly indent: number;
  readonly char: string;
  readonly length: number;
  readonly info: string;
}

interface ListMarker {
  readonly indent: number;
  readonly marker: string;
  readonly ordered: boolean;
  readonly content: string;
  readonly contentIndent: number;
}

interface ParsedLink {
  readonly label: string;
  readonly destination: string;
  readonly title: string | undefined;
  readonly end: number;
}

const ESCAPABLE = /[\\`*_{}\[\]()#+\-.!|~<>]/;

function escapeHtml(text: string): string {
  return text.replace(/[&<>]/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      default:
        return character;
    }
  });
}

function escapeAttribute(text: string): string {
  return escapeHtml(text).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function slugifyHeading(text: string): string {
  const normalized = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const slug = normalized.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  return slug === '' ? 'section' : slug;
}

function unescapeMarkdown(text: string): string {
  return text.replace(/\\([\\`*_{}\[\]()#+\-.!|~<>])/g, '$1');
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  const compact = trimmed.replace(/[\u0000-\u0020]+/g, '').toLowerCase();
  if (
    compact.startsWith('javascript:') ||
    compact.startsWith('vbscript:') ||
    compact.startsWith('data:text/html')
  ) {
    return '#';
  }
  return trimmed;
}

function extractPlainText(inline: string, allowHtml: boolean): string {
  let text = inline;
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  text = text.replace(/`+([^`]*)`+/g, '$1');
  text = text.replace(/<((?:https?:\/\/|mailto:)[^>]+|[^@\s<>]+@[^@\s<>]+)>/g, '$1');
  if (allowHtml) {
    text = text.replace(/<\/?[A-Za-z][^>]*>/g, '');
  }
  for (let pass = 0; pass < 3; pass++) {
    text = text.replace(/(\*\*\*|\*\*|\*|___|__|_|~~)(?=\S)([\s\S]*?\S)\1/g, '$2');
  }
  text = unescapeMarkdown(text);
  return text.replace(/\s+/g, ' ').trim();
}

function findCodeSpanClose(text: string, from: number, length: number): number {
  let i = from;
  while (i < text.length) {
    if (text[i] === '`') {
      let count = 1;
      while (text[i + count] === '`') count++;
      if (count === length) return i;
      i += count;
      continue;
    }
    i++;
  }
  return -1;
}

function findClosingMarker(text: string, marker: string, from: number): number {
  let i = from;
  while (i < text.length) {
    const ch = text[i] ?? '';
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '`') {
      let run = 1;
      while (text[i + run] === '`') run++;
      const close = findCodeSpanClose(text, i + run, run);
      if (close !== -1) {
        i = close + run;
        continue;
      }
      i += run;
      continue;
    }
    if (text.startsWith(marker, i)) return i;
    i++;
  }
  return -1;
}

function parseLinkAt(text: string, start: number): ParsedLink | null {
  if (text[start] !== '[') return null;
  let depth = 1;
  let i = start + 1;
  while (i < text.length) {
    const ch = text[i] ?? '';
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) break;
    }
    i++;
  }
  if (i >= text.length || text[i] !== ']') return null;
  const label = text.slice(start + 1, i);
  const openParen = i + 1;
  if (text[openParen] !== '(') return null;

  let cursor = openParen + 1;
  while (cursor < text.length && /\s/.test(text[cursor] ?? '')) cursor++;
  let destination = '';
  if (text[cursor] === '<') {
    cursor++;
    const destStart = cursor;
    while (cursor < text.length && text[cursor] !== '>') {
      if (text[cursor] === '\\') cursor++;
      cursor++;
    }
    if (cursor >= text.length) return null;
    destination = text.slice(destStart, cursor);
    cursor++;
  } else {
    const destStart = cursor;
    let parens = 0;
    while (cursor < text.length) {
      const ch = text[cursor] ?? '';
      if (ch === '\\') {
        cursor += 2;
        continue;
      }
      if (/\s/.test(ch)) break;
      if (ch === '(') parens++;
      else if (ch === ')') {
        if (parens === 0) break;
        parens--;
      }
      cursor++;
    }
    destination = text.slice(destStart, cursor);
  }

  while (cursor < text.length && /\s/.test(text[cursor] ?? '')) cursor++;
  let title: string | undefined;
  const titleChar = text[cursor];
  if (titleChar === '"' || titleChar === "'") {
    cursor++;
    let titleValue = '';
    let closed = false;
    while (cursor < text.length) {
      const ch = text[cursor] ?? '';
      if (ch === '\\' && cursor + 1 < text.length) {
        titleValue += text[cursor + 1] ?? '';
        cursor += 2;
        continue;
      }
      if (ch === titleChar) {
        cursor++;
        closed = true;
        break;
      }
      titleValue += ch;
      cursor++;
    }
    if (!closed) return null;
    title = titleValue;
    while (cursor < text.length && /\s/.test(text[cursor] ?? '')) cursor++;
  }
  if (text[cursor] !== ')') return null;

  return {
    label,
    destination: unescapeMarkdown(destination.trim()),
    title,
    end: cursor + 1,
  };
}

function tryDelimited(
  text: string,
  index: number,
  marker: string,
  openTag: string,
  closeTag: string,
  ctx: CompileContext,
  allowLinks: boolean,
): { html: string; next: number } | null {
  if (!text.startsWith(marker, index)) return null;
  if (marker.startsWith('_')) {
    const previous = index > 0 ? (text[index - 1] ?? '') : '';
    if (/[A-Za-z0-9]/.test(previous)) return null;
  }
  const start = index + marker.length;
  const first = text[start];
  if (first === undefined || /\s/.test(first)) return null;
  const close = findClosingMarker(text, marker, start);
  if (close === -1 || close === start) return null;
  const inner = text.slice(start, close);
  const last = inner[inner.length - 1] ?? '';
  if (inner.trim() === '' || /\s/.test(last)) return null;
  if (marker.startsWith('_')) {
    const next = close + marker.length;
    const after = text[next] ?? '';
    if (/[A-Za-z0-9]/.test(after)) return null;
  }
  return {
    html: `<${openTag}>${renderInlineRange(inner, ctx, allowLinks)}</${closeTag}>`,
    next: close + marker.length,
  };
}

function renderInlineRange(text: string, ctx: CompileContext, allowLinks: boolean): string {
  let html = '';
  let index = 0;

  while (index < text.length) {
    const ch = text[index] ?? '';

    if (ch === '\\') {
      const next = text[index + 1];
      if (next === '\n') {
        html += '<br>';
        index += 2;
        continue;
      }
      if (next !== undefined && ESCAPABLE.test(next)) {
        html += escapeHtml(next);
        index += 2;
        continue;
      }
      html += '\\';
      index++;
      continue;
    }

    if (ch === '`') {
      let run = 1;
      while (text[index + run] === '`') run++;
      const close = findCodeSpanClose(text, index + run, run);
      if (close !== -1) {
        let content = text.slice(index + run, close).replace(/\n/g, ' ');
        if (
          content.length >= 2 &&
          content.startsWith(' ') &&
          content.endsWith(' ') &&
          content.trim() !== ''
        ) {
          content = content.slice(1, -1);
        }
        html += `<code>${escapeHtml(content)}</code>`;
        index = close + run;
        continue;
      }
      html += escapeHtml('`'.repeat(run));
      index += run;
      continue;
    }

    if (ch === ' ' || ch === '\t') {
      let runEnd = index;
      while (runEnd < text.length && (text[runEnd] === ' ' || text[runEnd] === '\t')) runEnd++;
      const spaces = text.slice(index, runEnd);
      if (text[runEnd] === '\n' && runEnd - index >= 2) {
        html += '<br>';
        index = runEnd + 1;
        continue;
      }
      html += escapeHtml(spaces);
      index = runEnd;
      continue;
    }

    if (ch === '\n') {
      html += '\n';
      index++;
      continue;
    }

    if (ch === '!' && text[index + 1] === '[') {
      const image = parseLinkAt(text, index + 1);
      if (image) {
        const alt = escapeAttribute(extractPlainText(image.label, ctx.allowHtml));
        const src = escapeAttribute(sanitizeUrl(image.destination));
        const titleAttr =
          image.title !== undefined ? ` title="${escapeAttribute(image.title)}"` : '';
        html += `<img src="${src}" alt="${alt}"${titleAttr}>`;
        index = image.end;
        continue;
      }
      html += '!';
      index++;
      continue;
    }

    if (ch === '[' && allowLinks) {
      const link = parseLinkAt(text, index);
      if (link) {
        const href = escapeAttribute(sanitizeUrl(link.destination));
        const titleAttr = link.title !== undefined ? ` title="${escapeAttribute(link.title)}"` : '';
        html += `<a href="${href}"${titleAttr}>${renderInlineRange(link.label, ctx, false)}</a>`;
        index = link.end;
        continue;
      }
      html += '[';
      index++;
      continue;
    }

    if (ch === '<') {
      const close = text.indexOf('>', index + 1);
      if (close !== -1) {
        const inner = text.slice(index + 1, close);
        if (inner !== '' && !/\s/.test(inner) && /^[A-Za-z][A-Za-z0-9+.-]*:[^\s<>]+$/.test(inner)) {
          html += `<a href="${escapeAttribute(sanitizeUrl(inner))}">${escapeHtml(inner)}</a>`;
          index = close + 1;
          continue;
        }
        if (/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(inner)) {
          html += `<a href="mailto:${escapeAttribute(inner)}">${escapeHtml(inner)}</a>`;
          index = close + 1;
          continue;
        }
      }
      if (ctx.allowHtml) {
        const rest = text.slice(index);
        if (rest.startsWith('<!--')) {
          const endComment = text.indexOf('-->', index + 4);
          if (endComment !== -1) {
            html += text.slice(index, endComment + 3);
            index = endComment + 3;
            continue;
          }
        }
        const tagMatch = /^<\/?[A-Za-z][A-Za-z0-9-]*(?:\s+[^<>]*?)?\/?>/.exec(rest);
        if (tagMatch) {
          html += tagMatch[0];
          index += tagMatch[0].length;
          continue;
        }
        const declMatch = /^<![A-Za-z][^<>]*>/.exec(rest);
        if (declMatch) {
          html += declMatch[0];
          index += declMatch[0].length;
          continue;
        }
      }
      html += '&lt;';
      index++;
      continue;
    }

    if (ch === '*' || ch === '_' || (ch === '~' && ctx.gfm)) {
      const tripleChar = ch === '~' ? '' : ch;
      if (tripleChar !== '' && text.startsWith(tripleChar.repeat(3), index)) {
        const marker = tripleChar.repeat(3);
        const start = index + 3;
        const first = text[start];
        if (first !== undefined && !/\s/.test(first)) {
          const close = findClosingMarker(text, marker, start);
          if (close !== -1 && close > start) {
            const inner = text.slice(start, close);
            if (inner.trim() !== '' && !/\s/.test(inner[inner.length - 1] ?? '')) {
              html += `<strong><em>${renderInlineRange(inner, ctx, allowLinks)}</em></strong>`;
              index = close + 3;
              continue;
            }
          }
        }
      }

      if (ch === '~') {
        if (ctx.gfm) {
          const strike = tryDelimited(text, index, '~~', 'del', 'del', ctx, allowLinks);
          if (strike) {
            html += strike.html;
            index = strike.next;
            continue;
          }
        }
        html += '~';
        index++;
        continue;
      }

      const double = ch.repeat(2);
      if (text.startsWith(double, index)) {
        const strong = tryDelimited(text, index, double, 'strong', 'strong', ctx, allowLinks);
        if (strong) {
          html += strong.html;
          index = strong.next;
          continue;
        }
        html += double;
        index += 2;
        continue;
      }

      const emphasis = tryDelimited(text, index, ch, 'em', 'em', ctx, allowLinks);
      if (emphasis) {
        html += emphasis.html;
        index = emphasis.next;
        continue;
      }
      html += ch;
      index++;
      continue;
    }

    if (ctx.gfm && allowLinks && /[hHwW]/.test(ch)) {
      const previous = index > 0 ? (text[index - 1] ?? '') : '';
      if (previous === '' || /[\s([{]/.test(previous)) {
        const rest = text.slice(index);
        const match = /^(?:https?:\/\/|www\.)[^\s<>]+/i.exec(rest);
        if (match) {
          const matchedUrl = match[0] ?? '';
          let rawUrl = matchedUrl;
          let trailing = '';
          while (/[.,;:!?]$/.test(rawUrl)) {
            trailing = `${rawUrl.slice(-1)}${trailing}`;
            rawUrl = rawUrl.slice(0, -1);
          }
          while (rawUrl.endsWith(')')) {
            const opens = (rawUrl.match(/\(/g) ?? []).length;
            const closes = (rawUrl.match(/\)/g) ?? []).length;
            if (closes > opens) {
              trailing = `)${trailing}`;
              rawUrl = rawUrl.slice(0, -1);
            } else {
              break;
            }
          }
          if (rawUrl !== '') {
            const href = rawUrl.toLowerCase().startsWith('www.') ? `https://${rawUrl}` : rawUrl;
            html += `<a href="${escapeAttribute(sanitizeUrl(href))}">${escapeHtml(rawUrl)}</a>${escapeHtml(trailing)}`;
            index += matchedUrl.length;
            continue;
          }
        }
      }
    }

    html += escapeHtml(ch);
    index++;
  }

  return html;
}

function renderInline(text: string, ctx: CompileContext): string {
  return renderInlineRange(text, ctx, true);
}

function matchFence(line: string): FenceMatch | null {
  const match = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(line);
  if (!match) return null;
  const marker = match[2] ?? '';
  const info = (match[3] ?? '').trim();
  const char = marker[0] ?? '`';
  if (char === '`' && info.includes('`')) return null;
  return {
    indent: (match[1] ?? '').length,
    char,
    length: marker.length,
    info,
  };
}

function isClosingFence(line: string, fence: FenceMatch): boolean {
  const match = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
  if (!match) return false;
  const marker = match[1] ?? '';
  return (marker[0] ?? '') === fence.char && marker.length >= fence.length;
}

function stripUpTo(line: string, amount: number): string {
  let i = 0;
  while (i < amount && line[i] === ' ') i++;
  return line.slice(i);
}

function matchAtxHeading(line: string): HeadingMatch | null {
  const match = /^ {0,3}(#{1,6})(?:[ \t]+(.*)|[ \t]*)$/.exec(line);
  if (!match) return null;
  const depth = (match[1] ?? '#').length as 1 | 2 | 3 | 4 | 5 | 6;
  let text = (match[2] ?? '').trim();
  text = text.replace(/[ \t]+#+[ \t]*$/, '').trim();
  return { depth, text };
}

function setextDepth(line: string): 1 | 2 | null {
  const match = /^ {0,3}(=+|-+)[ \t]*$/.exec(line);
  if (!match) return null;
  return (match[1] ?? '').startsWith('=') ? 1 : 2;
}

function isThematicBreak(line: string): boolean {
  return (
    /^ {0,3}(?:\*[ \t]*){3,}$/.test(line) ||
    /^ {0,3}(?:-[ \t]*){3,}$/.test(line) ||
    /^ {0,3}(?:_[ \t]*){3,}$/.test(line)
  );
}

function matchListMarker(line: string): ListMarker | null {
  const match = /^( *)([-+*]|\d{1,9}[.)])(?:([ \t]+)(.*)|[ \t]*)$/.exec(line);
  if (!match) return null;
  const indent = (match[1] ?? '').length;
  const marker = match[2] ?? '-';
  const spacing = match[3] ?? '';
  const content = match[4] ?? '';
  return {
    indent,
    marker,
    ordered: /^\d/.test(marker),
    content,
    contentIndent: indent + marker.length + Math.min(spacing.length, 4),
  };
}

function countLeadingSpaces(line: string): number {
  let i = 0;
  while (line[i] === ' ') i++;
  return i;
}

function isHtmlBlockStart(line: string): boolean {
  const trimmed = line.trimStart();
  if (!trimmed.startsWith('<')) return false;
  if (trimmed.startsWith('<!--') || trimmed.startsWith('<!') || trimmed.startsWith('<?')) {
    return true;
  }
  return /^<\/?[A-Za-z][A-Za-z0-9-]*(?:\s|\/?>|$)/.test(trimmed);
}

function splitTableRow(line: string): string[] {
  let text = line.trim();
  if (text.startsWith('|')) text = text.slice(1);
  if (text.endsWith('|') && !text.endsWith('\\|')) text = text.slice(0, -1);
  const cells: string[] = [];
  let current = '';
  let inCode = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? '';
    if (ch === '\\' && text[i + 1] === '|') {
      current += '|';
      i++;
      continue;
    }
    if (ch === '`') {
      inCode = !inCode;
      current += ch;
      continue;
    }
    if (ch === '|' && !inCode) {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

function tableAlignment(cell: string): string | undefined {
  const trimmed = cell.trim();
  if (!/^:?-+:?$/.test(trimmed)) return undefined;
  const left = trimmed.startsWith(':');
  const right = trimmed.endsWith(':');
  if (left && right) return 'center';
  if (right) return 'right';
  if (left) return 'left';
  return undefined;
}

function alignmentAttribute(alignment: string | undefined): string {
  return alignment === undefined ? '' : ` align="${alignment}"`;
}

function isTableStart(lines: readonly string[], index: number, ctx: CompileContext): boolean {
  if (!ctx.gfm) return false;
  const headerLine = lines[index] ?? '';
  const delimiterLine = lines[index + 1];
  if (delimiterLine === undefined || !headerLine.includes('|')) return false;
  const headerCells = splitTableRow(headerLine);
  const delimiterCells = splitTableRow(delimiterLine);
  if (delimiterCells.length === 0 || delimiterCells.length !== headerCells.length) return false;
  return delimiterCells.every((cell) => /^:?-+:?$/.test(cell.trim()));
}

function isBlockStartLine(line: string, ctx: CompileContext): boolean {
  if (line.trim() === '') return true;
  if (matchFence(line)) return true;
  if (matchAtxHeading(line)) return true;
  if (isThematicBreak(line)) return true;
  if (/^ {0,3}>/.test(line)) return true;
  const list = matchListMarker(line);
  if (list && list.indent <= 3) return true;
  if (ctx.allowHtml && isHtmlBlockStart(line)) return true;
  return false;
}

function isBlockStartAt(lines: readonly string[], index: number, ctx: CompileContext): boolean {
  if (isBlockStartLine(lines[index] ?? '', ctx)) return true;
  return isTableStart(lines, index, ctx);
}

function renderHeading(
  depth: 1 | 2 | 3 | 4 | 5 | 6,
  inlineSource: string,
  ctx: CompileContext,
): string {
  const source = inlineSource.trim();
  const text = extractPlainText(source, ctx.allowHtml);
  const base = slugifyHeading(text);
  let slug = base;
  if (ctx.usedSlugs.has(slug)) {
    let suffix = 2;
    while (ctx.usedSlugs.has(`${base}-${suffix}`)) suffix++;
    slug = `${base}-${suffix}`;
  }
  ctx.usedSlugs.add(slug);
  ctx.headings.push({ depth, text, slug });
  return `<h${depth} id="${escapeAttribute(slug)}">${renderInline(source, ctx)}</h${depth}>`;
}

function renderListItem(itemLines: readonly string[], ctx: CompileContext): string {
  let contentLines = [...itemLines];
  let taskPrefix = '';

  if (ctx.gfm && contentLines.length > 0) {
    const first = contentLines[0] ?? '';
    const task = /^\[([ xX])\][ \t]+([\s\S]*)$/.exec(first);
    if (task) {
      const checked = (task[1] ?? '').toLowerCase() === 'x';
      taskPrefix = `<input type="checkbox" disabled${checked ? ' checked' : ''}> `;
      contentLines = [task[2] ?? '', ...contentLines.slice(1)];
    }
  }

  if (contentLines.every((line) => line.trim() === '')) return taskPrefix.trimEnd();

  const hasBlank = contentLines.some((line) => line.trim() === '');
  const hasBlock = contentLines.slice(1).some((line) => isBlockStartLine(line, ctx));
  if (!hasBlank && !hasBlock) {
    return `${taskPrefix}${renderInline(contentLines.join('\n').trim(), ctx)}`;
  }

  const innerBlocks = renderBlocks(contentLines, ctx);
  let inner = innerBlocks.join('\n');
  if (!hasBlank && innerBlocks.length === 1 && inner.startsWith('<p>') && inner.endsWith('</p>')) {
    inner = inner.slice(3, -4);
  }
  return `${taskPrefix}${inner}`;
}

function renderList(
  lines: readonly string[],
  startIndex: number,
  ctx: CompileContext,
): { html: string; next: number } {
  const first = matchListMarker(lines[startIndex] ?? '');
  if (!first) return { html: '', next: startIndex + 1 };

  const baseIndent = first.indent;
  const ordered = first.ordered;
  const startNumber = ordered ? Number.parseInt(first.marker, 10) || 1 : 1;
  const items: string[] = [];
  let j = startIndex;

  while (j < lines.length) {
    const current = lines[j] ?? '';
    const marker = matchListMarker(current);
    if (!marker || marker.indent !== baseIndent || marker.ordered !== ordered) break;

    const itemLines: string[] = [marker.content];
    const contentIndent = marker.contentIndent;
    j++;

    while (j < lines.length) {
      const line = lines[j] ?? '';
      if (line.trim() === '') {
        let k = j + 1;
        while (k < lines.length && (lines[k] ?? '').trim() === '') k++;
        if (k >= lines.length) {
          j = k;
          break;
        }
        const nextLine = lines[k] ?? '';
        const nextMarker = matchListMarker(nextLine);
        if (nextMarker && nextMarker.indent === baseIndent && nextMarker.ordered === ordered) {
          j = k;
          break;
        }
        if (countLeadingSpaces(nextLine) > baseIndent) {
          itemLines.push('');
          j++;
          continue;
        }
        j = k;
        break;
      }

      const lineIndent = countLeadingSpaces(line);
      if (lineIndent > baseIndent) {
        const remove = Math.min(lineIndent, contentIndent);
        itemLines.push(line.slice(remove));
        j++;
        continue;
      }
      break;
    }

    items.push(renderListItem(itemLines, ctx));
  }

  const tag = ordered ? 'ol' : 'ul';
  const startAttribute = ordered && startNumber !== 1 ? ` start="${startNumber}"` : '';
  const body = items.map((item) => `<li>${item}</li>`).join('\n');
  return {
    html: `<${tag}${startAttribute}>\n${body}\n</${tag}>`,
    next: j,
  };
}

function renderTable(
  lines: readonly string[],
  startIndex: number,
  ctx: CompileContext,
): { html: string; next: number } {
  const headerCells = splitTableRow(lines[startIndex] ?? '');
  const delimiterCells = splitTableRow(lines[startIndex + 1] ?? '');
  const columnCount = headerCells.length;
  const alignments: (string | undefined)[] = [];
  for (let i = 0; i < columnCount; i++) {
    alignments.push(tableAlignment(delimiterCells[i] ?? ''));
  }

  let j = startIndex + 2;
  const bodyRows: string[][] = [];
  while (j < lines.length) {
    const row = lines[j] ?? '';
    if (row.trim() === '' || !row.includes('|')) break;
    if (isBlockStartLine(row, ctx)) break;
    const cells = splitTableRow(row);
    const normalized: string[] = [];
    for (let c = 0; c < columnCount; c++) normalized.push(cells[c] ?? '');
    bodyRows.push(normalized);
    j++;
  }

  const headHtml = headerCells
    .map(
      (cell, index) =>
        `<th${alignmentAttribute(alignments[index])}>${renderInline(cell, ctx)}</th>`,
    )
    .join('');
  let bodyHtml = '';
  if (bodyRows.length > 0) {
    const rowsHtml = bodyRows
      .map(
        (cells) =>
          `<tr>${cells
            .map(
              (cell, index) =>
                `<td${alignmentAttribute(alignments[index])}>${renderInline(cell, ctx)}</td>`,
            )
            .join('')}</tr>`,
      )
      .join('\n');
    bodyHtml = `\n<tbody>\n${rowsHtml}\n</tbody>`;
  }

  return {
    html: `<table>\n<thead>\n<tr>${headHtml}</tr>\n</thead>${bodyHtml}\n</table>`,
    next: j,
  };
}

function renderBlocks(lines: readonly string[], ctx: CompileContext): string[] {
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (line.trim() === '') {
      i++;
      continue;
    }

    const fence = matchFence(line);
    if (fence) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length) {
        const current = lines[i] ?? '';
        if (isClosingFence(current, fence)) {
          i++;
          break;
        }
        codeLines.push(stripUpTo(current, fence.indent));
        i++;
      }
      const language = fence.info.split(/\s+/)[0] ?? '';
      const code = codeLines.join('\n');
      const content = code.length > 0 ? `${code}\n` : '';
      const languageClass = language === '' ? '' : ` class="language-${escapeAttribute(language)}"`;
      blocks.push(`<pre><code${languageClass}>${escapeHtml(content)}</code></pre>`);
      continue;
    }

    const heading = matchAtxHeading(line);
    if (heading) {
      blocks.push(renderHeading(heading.depth, heading.text, ctx));
      i++;
      continue;
    }

    if (isThematicBreak(line)) {
      blocks.push('<hr>');
      i++;
      continue;
    }

    if (/^ {0,3}>/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length) {
        const match = /^ {0,3}> ?(.*)$/.exec(lines[i] ?? '');
        if (!match) break;
        quoteLines.push(match[1] ?? '');
        i++;
      }
      const inner = renderBlocks(quoteLines, ctx).join('\n');
      blocks.push(
        inner === '' ? '<blockquote>\n</blockquote>' : `<blockquote>\n${inner}\n</blockquote>`,
      );
      continue;
    }

    const listMarker = matchListMarker(line);
    if (listMarker && listMarker.indent <= 3) {
      const rendered = renderList(lines, i, ctx);
      blocks.push(rendered.html);
      i = rendered.next;
      continue;
    }

    if (ctx.allowHtml && isHtmlBlockStart(line)) {
      const htmlLines: string[] = [line];
      i++;
      while (i < lines.length && (lines[i] ?? '').trim() !== '') {
        htmlLines.push(lines[i] ?? '');
        i++;
      }
      blocks.push(htmlLines.join('\n'));
      continue;
    }

    if (isTableStart(lines, i, ctx)) {
      const rendered = renderTable(lines, i, ctx);
      blocks.push(rendered.html);
      i = rendered.next;
      continue;
    }

    const paraLines: string[] = [line.replace(/^ {0,3}/, '')];
    i++;
    let setext: 1 | 2 | null = null;
    while (i < lines.length) {
      const next = lines[i] ?? '';
      if (next.trim() === '') break;
      const depth = setextDepth(next);
      if (depth !== null) {
        setext = depth;
        i++;
        break;
      }
      if (isBlockStartAt(lines, i, ctx)) break;
      paraLines.push(next.replace(/^ {0,3}/, ''));
      i++;
    }
    const text = paraLines.join('\n');
    if (setext !== null) {
      blocks.push(renderHeading(setext, text, ctx));
    } else {
      blocks.push(`<p>${renderInline(text, ctx)}</p>`);
    }
  }

  return blocks;
}

/**
 * Compiles Markdown source into HTML and heading metadata.
 */
export function compileMarkdown(source: string, options?: MarkdownOptions): CompiledMarkdown {
  const allowHtml = options?.allowHtml ?? false;
  const gfm = options?.gfm ?? true;
  const ctx: CompileContext = {
    allowHtml,
    gfm,
    headings: [],
    usedSlugs: new Set<string>(),
  };
  const normalized = source.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const blocks = renderBlocks(lines, ctx);
  return {
    html: blocks.join('\n'),
    headings: ctx.headings,
  };
}
