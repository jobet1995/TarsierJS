// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { compileMarkdown } from '../src/index.js';

describe('markdown', () => {
  it('compiles GitHub Flavoured Markdown into HTML', () => {
    const source = [
      '# Hello **World**',
      '',
      'A paragraph with *italic*, **bold**, `code`, and [Tarsier](https://tarsier.dev "Site").',
      'A hard break here  ',
      'and the next line.',
      '',
      'Visit https://example.com.',
      '',
      '> A quote',
      '',
      '- one',
      '- two',
      '',
      '1. first',
      '2. second',
      '',
      '~~~ts',
      'const value = 1 < 2;',
      '~~~',
      '',
      '~~stale~~',
      '',
      '| Name | Value |',
      '| --- | --- |',
      '| A | 1 |',
    ].join('\n');

    const { html } = compileMarkdown(source);

    expect(html).toContain('<h1 id="hello-world">Hello <strong>World</strong></h1>');
    expect(html).toContain(
      '<p>A paragraph with <em>italic</em>, <strong>bold</strong>, <code>code</code>, and <a href="https://tarsier.dev" title="Site">Tarsier</a>.\nA hard break here<br>and the next line.</p>',
    );
    expect(html).toContain('<a href="https://example.com">https://example.com</a>');
    expect(html).toContain('<blockquote>\n<p>A quote</p>\n</blockquote>');
    expect(html).toContain('<ul>\n<li>one</li>\n<li>two</li>\n</ul>');
    expect(html).toContain('<ol>\n<li>first</li>\n<li>second</li>\n</ol>');
    expect(html).toContain('<pre><code class="language-ts">const value = 1 &lt; 2;\n</code></pre>');
    expect(html).toContain('<del>stale</del>');
    expect(html).toContain('<table>');
    expect(html).toContain('<th>Name</th>');
    expect(html).toContain('<td>A</td>');
  });

  it('extracts headings with stable anchor slugs', () => {
    const source = [
      '# Hello, World!',
      '## Café & Tea',
      '### Hello, World!',
      '#### `code` and **bold**',
      '##### Five',
      '###### Six',
    ].join('\n\n');

    const compiled = compileMarkdown(source);

    expect(compiled.headings).toEqual([
      { depth: 1, text: 'Hello, World!', slug: 'hello-world' },
      { depth: 2, text: 'Café & Tea', slug: 'cafe-tea' },
      { depth: 3, text: 'Hello, World!', slug: 'hello-world-2' },
      { depth: 4, text: 'code and bold', slug: 'code-and-bold' },
      { depth: 5, text: 'Five', slug: 'five' },
      { depth: 6, text: 'Six', slug: 'six' },
    ]);
    expect(compiled.html).toContain('<h2 id="cafe-tea">Café &amp; Tea</h2>');
    expect(compiled.html).toContain('<h3 id="hello-world-2">Hello, World!</h3>');
  });

  it('escapes raw HTML unless allowHtml is enabled', () => {
    const source = '<div class="box"><script>alert("x")</script></div>';

    const escaped = compileMarkdown(source);
    expect(escaped.html).not.toContain('<script>');
    expect(escaped.html).not.toContain('<div');
    expect(escaped.html).toContain('&lt;div class="box"&gt;');
    expect(escaped.html).toContain('&lt;script&gt;');

    const allowed = compileMarkdown(source, { allowHtml: true });
    expect(allowed.html).toContain('<div class="box">');
    expect(allowed.html).toContain('<script>alert("x")</script>');
  });

  it('treats component-like tags as escaped text without an MDX compiler and toggles GFM', () => {
    const component = compileMarkdown('<Counter count={1} />');
    expect(component.html).toContain('&lt;Counter count={1} /&gt;');
    expect(component.html).not.toContain('<Counter');

    const withoutGfm = compileMarkdown(
      ['~~not struck~~', '', '| A | B |', '| --- | --- |', '| 1 | 2 |'].join('\n'),
      { gfm: false },
    );
    expect(withoutGfm.html).not.toContain('<del>');
    expect(withoutGfm.html).not.toContain('<table>');
    expect(withoutGfm.html).toContain('~~not struck~~');
  });
});
