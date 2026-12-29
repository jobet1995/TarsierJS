// Scoped CSS selector rewriting for `.trs` components.
const NESTED_AT_RULES = new Set([
  'media',
  'supports',
  'container',
  'layer',
  'document',
  'scope',
  'starting-style',
]);

function skipComment(css: string, index: number, end: number): number {
  const close = css.indexOf('*/', index + 2);
  return close === -1 || close + 2 > end ? end : close + 2;
}

function skipString(css: string, index: number, end: number): number {
  const quote = css[index];
  let cursor = index + 1;
  while (cursor < end) {
    const char = css[cursor];
    if (char === '\\') {
      cursor += 2;
      continue;
    }
    if (char === quote) return cursor + 1;
    cursor += 1;
  }
  return end;
}

function findRuleBoundary(css: string, start: number, end: number): number {
  let paren = 0;
  let bracket = 0;
  let cursor = start;
  while (cursor < end) {
    const char = css[cursor];
    const next = css[cursor + 1];
    if (char === '/' && next === '*') {
      cursor = skipComment(css, cursor, end);
      continue;
    }
    if (char === '"' || char === "'") {
      cursor = skipString(css, cursor, end);
      continue;
    }
    if (char === '\\') {
      cursor += 2;
      continue;
    }
    if (char === '(') paren += 1;
    else if (char === ')') paren = Math.max(0, paren - 1);
    else if (char === '[') bracket += 1;
    else if (char === ']') bracket = Math.max(0, bracket - 1);
    else if (paren === 0 && bracket === 0 && (char === '{' || char === ';')) return cursor;
    cursor += 1;
  }
  return end;
}

function findMatchingBrace(css: string, start: number, end: number): number {
  let depth = 1;
  let cursor = start;
  while (cursor < end) {
    const char = css[cursor];
    const next = css[cursor + 1];
    if (char === '/' && next === '*') {
      cursor = skipComment(css, cursor, end);
      continue;
    }
    if (char === '"' || char === "'") {
      cursor = skipString(css, cursor, end);
      continue;
    }
    if (char === '\\') {
      cursor += 2;
      continue;
    }
    if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return cursor;
    }
    cursor += 1;
  }
  return end;
}

function splitSelectorList(selectors: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let paren = 0;
  let bracket = 0;
  let cursor = 0;
  while (cursor < selectors.length) {
    const char = selectors[cursor];
    if (char === '"' || char === "'") {
      const quote = char;
      cursor += 1;
      while (cursor < selectors.length) {
        if (selectors[cursor] === '\\') {
          cursor += 2;
          continue;
        }
        if (selectors[cursor] === quote) {
          cursor += 1;
          break;
        }
        cursor += 1;
      }
      continue;
    }
    if (char === '(') paren += 1;
    else if (char === ')') paren = Math.max(0, paren - 1);
    else if (char === '[') bracket += 1;
    else if (char === ']') bracket = Math.max(0, bracket - 1);
    else if (char === ',' && paren === 0 && bracket === 0) {
      parts.push(selectors.slice(start, cursor));
      start = cursor + 1;
    }
    cursor += 1;
  }
  parts.push(selectors.slice(start));
  return parts;
}

function findPseudoElementIndex(selector: string): number {
  let paren = 0;
  let bracket = 0;
  let cursor = 0;
  while (cursor < selector.length) {
    const char = selector[cursor];
    if (char === '"' || char === "'") {
      const quote = char;
      cursor += 1;
      while (cursor < selector.length) {
        if (selector[cursor] === '\\') {
          cursor += 2;
          continue;
        }
        if (selector[cursor] === quote) {
          cursor += 1;
          break;
        }
        cursor += 1;
      }
      continue;
    }
    if (char === '(') paren += 1;
    else if (char === ')') paren = Math.max(0, paren - 1);
    else if (char === '[') bracket += 1;
    else if (char === ']') bracket = Math.max(0, bracket - 1);
    else if (char === ':' && paren === 0 && bracket === 0) {
      if (selector[cursor + 1] === ':') return cursor;
      if (/^(?:before|after|first-line|first-letter)\b/.test(selector.slice(cursor + 1))) {
        return cursor;
      }
    }
    cursor += 1;
  }
  return -1;
}

function scopeSelector(selector: string, attribute: string): string {
  const trimmed = selector.trim();
  if (trimmed.length === 0) return selector;
  if (trimmed.includes('data-tarsier-scope=')) return trimmed;

  const pseudoElement = findPseudoElementIndex(trimmed);
  if (pseudoElement === -1) return `${trimmed}${attribute}`;
  return `${trimmed.slice(0, pseudoElement)}${attribute}${trimmed.slice(pseudoElement)}`;
}

function scopeSelectorList(prelude: string, attribute: string): string {
  return splitSelectorList(prelude)
    .map((selector) => scopeSelector(selector, attribute))
    .join(', ');
}

function scopeRange(css: string, start: number, end: number, attribute: string): string {
  let output = '';
  let cursor = start;

  while (cursor < end) {
    const boundary = findRuleBoundary(css, cursor, end);
    if (boundary >= end) {
      output += css.slice(cursor, end);
      break;
    }

    if (css[boundary] === ';') {
      output += css.slice(cursor, boundary + 1);
      cursor = boundary + 1;
      continue;
    }

    const prelude = css.slice(cursor, boundary);
    const close = findMatchingBrace(css, boundary + 1, end);
    const innerEnd = close < end ? close : end;
    const next = close < end ? close + 1 : end;
    const trimmed = prelude.trim();
    const atRule = /^@([a-zA-Z-]+)/.exec(trimmed);

    if (atRule !== null) {
      const atName = (atRule[1] ?? '').toLowerCase();
      if (NESTED_AT_RULES.has(atName)) {
        const inner = scopeRange(css, boundary + 1, innerEnd, attribute);
        output += `${prelude}{${inner}${close < end ? '}' : ''}`;
      } else {
        output += css.slice(cursor, next);
      }
      cursor = next;
      continue;
    }

    const leading = /^\s*/.exec(prelude)?.[0] ?? '';
    const rest = prelude.slice(leading.length);
    const trailing = /\s*$/.exec(rest)?.[0] ?? '';
    const selector = rest.slice(0, rest.length - trailing.length);
    output += `${leading}${scopeSelectorList(selector, attribute)}${trailing}{${css.slice(
      boundary + 1,
      innerEnd,
    )}${close < end ? '}' : ''}`;
    cursor = next;
  }

  return output;
}

/** Rewrites selectors in `css` to require the component's scope attribute. */
export function scopeCss(css: string, scopeId: string): string {
  const escapedId = scopeId.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const attribute = `[data-tarsier-scope="${escapedId}"]`;
  return scopeRange(css, 0, css.length, attribute);
}
