// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from '../src/index.js';

describe('frontmatter', () => {
  it('parses YAML frontmatter delimited by triple dashes', () => {
    const source = [
      '---',
      'title: "Hello: World"',
      "description: 'It''s a frontmatter test'",
      'date: 2026-12-29',
      'draft: true',
      'count: 3',
      'rating: 4.5',
      'empty: null',
      'tags:',
      '  - reactivity',
      '  - architecture',
      'authors: [jobet, "Ada Lovelace"]',
      'nested:',
      '  enabled: false',
      '  note: ~ # comment',
      '---',
      '',
      '# Body',
    ].join('\n');

    const parsed = parseFrontmatter<{
      title: string;
      description: string;
      date: string;
      draft: boolean;
      count: number;
      rating: number;
      empty: null;
      tags: string[];
      authors: string[];
      nested: { enabled: boolean; note: null };
    }>(source);

    expect(parsed.data.title).toBe('Hello: World');
    expect(parsed.data.description).toBe("It's a frontmatter test");
    expect(parsed.data.date).toBe('2026-12-29');
    expect(parsed.data.draft).toBe(true);
    expect(parsed.data.count).toBe(3);
    expect(parsed.data.rating).toBe(4.5);
    expect(parsed.data.empty).toBeNull();
    expect(parsed.data.tags).toEqual(['reactivity', 'architecture']);
    expect(parsed.data.authors).toEqual(['jobet', 'Ada Lovelace']);
    expect(parsed.data.nested).toEqual({ enabled: false, note: null });
    expect(parsed.raw).toContain('title: "Hello: World"');
    expect(parsed.body).toBe('\n# Body');
  });

  it('returns an empty data object when no frontmatter block is present', () => {
    const source = '# Just Markdown\n\nNo frontmatter here.\n';
    const parsed = parseFrontmatter(source);
    expect(parsed.data).toEqual({});
    expect(parsed.body).toBe(source);
    expect(parsed.raw).toBe('');
  });

  it('preserves the Markdown body byte-for-byte after the frontmatter block', () => {
    const body = '\n# Hello\r\n\r\nLine with **bold** and trailing spaces  \n\n';
    const source = `---\r\ntitle: Hi\r\n---\r\n${body}`;
    const parsed = parseFrontmatter<{ title: string }>(source);
    expect(parsed.data).toEqual({ title: 'Hi' });
    expect(parsed.body).toBe(body);
    expect(parsed.raw).toBe('title: Hi');
  });

  it('reports malformed frontmatter with the source position', () => {
    expect(() => parseFrontmatter('---\ntitle: Hi\nno colon here\n---\nBody')).toThrowError(
      /Malformed frontmatter at line 3/i,
    );
    expect(() => parseFrontmatter('---\ntitle: "unterminated\n---\nBody')).toThrowError(
      /Malformed frontmatter at line 2/i,
    );
    expect(() => parseFrontmatter('---\ntitle: Hi\n  unexpected: indent\n---\nBody')).toThrowError(
      /Malformed frontmatter at line 3/i,
    );
    expect(() => parseFrontmatter('---\ntitle: Hi\nBody without closing delimiter')).toThrowError(
      /Malformed frontmatter at line 1/i,
    );
    expect(() => parseFrontmatter('---\n- list at top level\n---\nBody')).toThrowError(
      /Malformed frontmatter at line 2/i,
    );
  });
});
