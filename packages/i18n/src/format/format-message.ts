// Message formatting for named `{placeholder}` interpolation.
//
// Escaping rules:
// - `{{` and `}}` produce literal `{` and `}` characters.
// - A `{name}` token whose parameter is missing is left unchanged.
// - Parameter values are inserted verbatim (no HTML escaping); renderers are
//   responsible for escaping untrusted text for their output context.
// - `{name, plural, ...}` and `{name, select, ...}` support a small ICU-style
//   subset with `=N`, `zero`, `one`, `two`, `other` plural options, arbitrary
//   select keys plus `other`, and `#` replaced by the plural count.
import type { TranslationParams } from '../i18n/i18n-types.js';

const IDENTIFIER = /^[A-Za-z0-9_.-]+$/;

function lookupParam(
  params: TranslationParams | undefined,
  name: string,
): string | number | undefined {
  if (params === undefined) return undefined;
  if (!Object.prototype.hasOwnProperty.call(params, name)) return undefined;
  return params[name];
}

function findClosingBrace(text: string, start: number): number {
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    const character = text[index];
    if (character === '{') {
      depth += 1;
    } else if (character === '}') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function parseOptions(source: string): Map<string, string> | null {
  const options = new Map<string, string>();
  let index = 0;
  while (index < source.length) {
    while (index < source.length && /\s/.test(source[index] ?? '')) index += 1;
    if (index >= source.length) break;

    const selectorStart = index;
    while (index < source.length) {
      const character = source[index];
      if (character === undefined || character === '{' || /\s/.test(character)) break;
      index += 1;
    }
    const selector = source.slice(selectorStart, index);
    if (selector.length === 0) return null;

    while (index < source.length && /\s/.test(source[index] ?? '')) index += 1;
    if (source[index] !== '{') return null;
    const closing = findClosingBrace(source, index);
    if (closing === -1) return null;

    options.set(selector, source.slice(index + 1, closing));
    index = closing + 1;
  }
  return options;
}

function pluralOption(count: number, options: Map<string, string>): string | undefined {
  const exact = options.get(`=${String(count)}`);
  if (exact !== undefined) return exact;
  if (count === 0) {
    const zero = options.get('zero');
    if (zero !== undefined) return zero;
  }
  if (count === 1 || count === -1) {
    const one = options.get('one');
    if (one !== undefined) return one;
  }
  if (count === 2) {
    const two = options.get('two');
    if (two !== undefined) return two;
  }
  return options.get('other');
}

function formatExpression(
  expression: string,
  original: string,
  params: TranslationParams | undefined,
  pound: string | null,
): string {
  if (IDENTIFIER.test(expression)) {
    const value = lookupParam(params, expression);
    return value === undefined ? original : String(value);
  }

  const firstComma = expression.indexOf(',');
  if (firstComma === -1) return original;
  const secondComma = expression.indexOf(',', firstComma + 1);
  if (secondComma === -1) return original;

  const variable = expression.slice(0, firstComma).trim();
  const kind = expression.slice(firstComma + 1, secondComma).trim();
  if (!IDENTIFIER.test(variable) || (kind !== 'plural' && kind !== 'select')) {
    return original;
  }

  const options = parseOptions(expression.slice(secondComma + 1));
  if (options === null || options.size === 0) return original;

  const rawValue = lookupParam(params, variable);
  if (rawValue === undefined) return original;

  if (kind === 'select') {
    const selected = options.get(String(rawValue)) ?? options.get('other');
    if (selected === undefined) return original;
    return formatText(selected, params, pound);
  }

  const numeric =
    typeof rawValue === 'number'
      ? rawValue
      : rawValue.trim() === ''
        ? Number.NaN
        : Number(rawValue);
  if (!Number.isFinite(numeric)) return original;
  const selected = pluralOption(numeric, options);
  if (selected === undefined) return original;
  return formatText(selected, params, String(numeric));
}

function formatText(
  text: string,
  params: TranslationParams | undefined,
  pound: string | null,
): string {
  let output = '';
  let index = 0;

  while (index < text.length) {
    const character = text[index];
    if (character === '{') {
      if (text.startsWith('{{', index)) {
        output += '{';
        index += 2;
        continue;
      }
      const closing = findClosingBrace(text, index);
      if (closing === -1) {
        output += character;
        index += 1;
        continue;
      }
      const expression = text.slice(index + 1, closing);
      output += formatExpression(expression, text.slice(index, closing + 1), params, pound);
      index = closing + 1;
      continue;
    }

    if (character === '}') {
      if (text.startsWith('}}', index)) {
        output += '}';
        index += 2;
        continue;
      }
      output += character;
      index += 1;
      continue;
    }

    if (character === '#' && pound !== null) {
      output += pound;
      index += 1;
      continue;
    }

    output += character ?? '';
    index += 1;
  }

  return output;
}

/**
 * Formats a message template with named parameters.
 *
 * Missing parameters leave their `{placeholder}` token intact, and doubled
 * braces emit literal braces. Values are not HTML-escaped.
 */
export function formatMessage(template: string, params?: TranslationParams): string {
  return formatText(template, params, null);
}
