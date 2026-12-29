// Deterministic HTML rendering for resolved head content.
import type { HeadEntry, HeadTagName, ResolvedHead } from './head-types.js';

const HTML_ESCAPE: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const ATTRIBUTE_NAME = /^[A-Za-z_:][A-Za-z0-9_.:-]*$/;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPE[character] ?? character);
}

function renderAttributes(attrs: Readonly<Record<string, string>> | undefined): string {
  if (attrs === undefined) return '';
  let output = '';
  for (const [name, value] of Object.entries(attrs)) {
    if (!ATTRIBUTE_NAME.test(name)) continue;
    output += ` ${name}="${escapeHtml(String(value))}"`;
  }
  return output;
}

function isVoidTag(tag: HeadTagName): boolean {
  return tag === 'meta' || tag === 'link' || tag === 'base';
}

function renderEntry(entry: HeadEntry): string | null {
  if (entry.tag === 'title') return null;
  const attributes = renderAttributes(entry.attrs);
  if (isVoidTag(entry.tag)) {
    return `<${entry.tag}${attributes}>`;
  }
  if (entry.tag === 'script' || entry.tag === 'style') {
    return `<${entry.tag}${attributes}>${escapeHtml(entry.text ?? '')}</${entry.tag}>`;
  }
  return null;
}

/**
 * Renders resolved head content as HTML tags for server-side rendering.
 *
 * Attribute values and text content are HTML-escaped, void tags (`meta`,
 * `link`, `base`) are emitted without closing tags, and output is deterministic
 * (title first, then entries in resolved order separated by newlines).
 */
export function renderHead(head: ResolvedHead): string {
  const parts: string[] = [];
  if (head.title !== null) {
    parts.push(`<title>${escapeHtml(head.title)}</title>`);
  }
  for (const entry of head.entries) {
    const rendered = renderEntry(entry);
    if (rendered !== null) parts.push(rendered);
  }
  return parts.join('\n');
}
