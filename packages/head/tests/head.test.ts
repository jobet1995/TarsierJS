// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createHead, renderHead } from '../src/index.js';

describe('head management', () => {
  it('adds and replaces entries matched by key', () => {
    const head = createHead();

    head.set({
      tag: 'meta',
      key: 'description',
      attrs: { name: 'description', content: 'First' },
    });
    head.set({
      tag: 'meta',
      key: 'description',
      attrs: { name: 'description', content: 'Second' },
    });

    expect(head.resolve().entries).toEqual([
      {
        tag: 'meta',
        key: 'description',
        attrs: { name: 'description', content: 'Second' },
      },
    ]);
  });

  it('removes entries by key and clears all entries', () => {
    const head = createHead();
    head.set({ tag: 'meta', key: 'description', attrs: { name: 'description', content: 'x' } });
    head.set({ tag: 'link', key: 'canonical', attrs: { rel: 'canonical', href: '/page' } });
    head.set({ tag: 'meta', attrs: { name: 'unkeyed', content: 'kept' } });

    head.remove('description');
    expect(head.resolve().entries.map((entry) => entry.attrs?.['name'] ?? entry.key)).toEqual([
      'canonical',
      'unkeyed',
    ]);
    head.remove('missing');
    expect(head.resolve().entries).toHaveLength(2);

    head.clear();
    expect(head.resolve().entries).toEqual([]);
  });

  it('applies defaultTitle and titleTemplate when resolving the title', () => {
    expect(createHead().resolve().title).toBeNull();
    expect(createHead({ defaultTitle: 'Tarsier.js' }).resolve().title).toBe('Tarsier.js');

    const head = createHead({
      titleTemplate: '%s · Tarsier.js',
      defaultTitle: 'Tarsier.js',
    });
    expect(head.resolve().title).toBe('Tarsier.js');

    head.set({ tag: 'title', text: 'Home' });
    expect(head.resolve().title).toBe('Home · Tarsier.js');
    expect(head.resolve().entries).toEqual([]);

    head.set({ tag: 'title', text: 'About' });
    expect(head.resolve().title).toBe('About · Tarsier.js');

    head.clear();
    expect(head.resolve().title).toBe('Tarsier.js');

    const repeated = createHead({ titleTemplate: '%s / %s' });
    repeated.set({ tag: 'title', text: 'Page' });
    expect(repeated.resolve().title).toBe('Page / Page');
  });

  it('deduplicates entries and resolves them in deterministic order', () => {
    const head = createHead();
    head.set({ tag: 'meta', key: 'a', attrs: { name: 'a', content: '1' } });
    head.set({ tag: 'meta', key: 'b', attrs: { name: 'b', content: '2' } });
    head.set({ tag: 'meta', key: 'c', attrs: { name: 'c', content: '3' } });

    head.set({ tag: 'meta', key: 'b', attrs: { name: 'b', content: 'updated' } });

    const first = head.resolve();
    expect(first.entries.map((entry) => entry.key)).toEqual(['a', 'b', 'c']);
    expect(first.entries[1]?.attrs?.['content']).toBe('updated');

    // Replacing a key keeps its original position; unkeyed entries append.
    head.set({ tag: 'meta', attrs: { name: 'extra', content: '4' } });
    head.set({ tag: 'meta', attrs: { name: 'extra2', content: '5' } });
    expect(head.resolve().entries.map((entry) => entry.key ?? entry.attrs?.['name'])).toEqual([
      'a',
      'b',
      'c',
      'extra',
      'extra2',
    ]);
    expect(head.resolve()).toEqual(head.resolve());
  });

  it('renders escaped HTML tags for server-side rendering', () => {
    const head = createHead({
      titleTemplate: '%s · <Site>',
      defaultTitle: 'Default',
    });
    head.set({
      tag: 'meta',
      key: 'description',
      attrs: {
        name: 'description',
        content: '"quoted" & <tag>',
      },
    });
    head.set({
      tag: 'link',
      key: 'canonical',
      attrs: { rel: 'canonical', href: '/a?b=1&c=2' },
    });
    head.set({
      tag: 'style',
      key: 'styles',
      text: 'body > h1 { content: "x"; }',
    });
    head.set({
      tag: 'title',
      key: 'title',
      text: 'Home <script>',
    });

    const html = renderHead(head.resolve());
    expect(html).toBe(
      [
        '<title>Home &lt;script&gt; · &lt;Site&gt;</title>',
        '<meta name="description" content="&quot;quoted&quot; &amp; &lt;tag&gt;">',
        '<link rel="canonical" href="/a?b=1&amp;c=2">',
        '<style>body &gt; h1 { content: &quot;x&quot;; }</style>',
      ].join('\n'),
    );
    expect(html).not.toContain('<script>');
    expect(renderHead(head.resolve())).toBe(html);
  });

  it('renders directly supplied resolved head descriptors', () => {
    const html = renderHead({
      title: 'A & B',
      entries: [
        { tag: 'base', attrs: { href: '/' } },
        { tag: 'script', attrs: { src: '/app.js' }, text: 'if (a < b) {}' },
      ],
    });

    expect(html).toBe(
      [
        '<title>A &amp; B</title>',
        '<base href="/">',
        '<script src="/app.js">if (a &lt; b) {}</script>',
      ].join('\n'),
    );
    expect(renderHead({ title: null, entries: [] })).toBe('');
  });

  it('keeps head management free of browser-only DOM APIs', () => {
    expect(typeof (globalThis as { document?: unknown }).document).toBe('undefined');

    const head = createHead({ defaultTitle: 'SSR' });
    head.set({ tag: 'meta', attrs: { name: 'description', content: 'safe' } });
    const resolved = head.resolve();

    expect(resolved.title).toBe('SSR');
    expect(renderHead(resolved)).toContain('<meta');
  });
});
