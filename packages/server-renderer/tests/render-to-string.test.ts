// @vitest-environment node

import { createContext, onCleanup, onMount, useContext } from '@tarsierjs/core';
import { Fragment, jsx, jsxs } from '@tarsierjs/core/jsx-runtime';
import { describe, expect, it } from 'vitest';
import { escapeHtml, renderToString, serializeState } from '../src/index.js';

function text(value: string) {
  return { children: value };
}

describe('renderToString', () => {
  it('renders a component tree to an HTML string', () => {
    const Card = () =>
      jsxs('section', {
        class: 'greeting',
        'data-id': 1,
        disabled: true,
        hidden: false,
        style: { fontSize: 16, opacity: 0.5 },
        children: [
          jsx('h1', text('Hello <Tarsier> & "friends"')),
          jsx('img', { src: '/tarsier.png', alt: 'a"b' }),
          jsx('input', { value: 'x', disabled: true }),
        ],
      });

    expect(renderToString(Card)).toBe(
      '<section class="greeting" data-id="1" disabled style="font-size: 16px; opacity: 0.5">' +
        '<h1>Hello &lt;Tarsier&gt; &amp; &quot;friends&quot;</h1>' +
        '<img src="/tarsier.png" alt="a&quot;b">' +
        '<input value="x" disabled>' +
        '</section>',
    );
  });

  it('escapes text and attribute values', () => {
    expect(escapeHtml(`<script attr="x">'&</script>`)).toBe(
      '&lt;script attr=&quot;x&quot;&gt;&#39;&amp;&lt;/script&gt;',
    );
    expect(renderToString(() => jsx('div', { title: '<tag>' }))).toBe(
      '<div title="&lt;tag&gt;"></div>',
    );
  });

  it('renders static and dynamic children in order', () => {
    const Item = (props: { label: string }) => jsx('li', text(props.label));
    const List = () =>
      jsxs('ul', {
        children: [
          jsx(Item, { label: 'first' }),
          false,
          jsx('li', text('second')),
          jsx(Fragment, { children: [jsx('li', text('third')), ' tail'] }),
        ],
      });

    expect(renderToString(List)).toBe('<ul><li>first</li><li>second</li><li>third</li> tail</ul>');
  });

  it('renders context providers and ignores onMount while running onCleanup', () => {
    const Theme = createContext('light');
    const Consumer = () => jsx('span', text(useContext(Theme)));
    const App = () => {
      onMount(() => {
        throw new Error('onMount must not run during SSR');
      });
      return jsx(Theme.Provider, { value: 'dark', children: jsx(Consumer, {}) });
    };

    expect(renderToString(App)).toBe('<span>dark</span>');

    const cleanups: string[] = [];
    const WithCleanup = () => {
      onCleanup(() => cleanups.push('cleaned'));
      return jsx('div', text('cleanup'));
    };
    expect(renderToString(WithCleanup)).toBe('<div>cleanup</div>');
    expect(cleanups).toEqual(['cleaned']);
  });

  it('serialises state safely for embedding in HTML', () => {
    const state = { text: '</script><script>alert("x")</script>&', count: 1 };
    const serialized = serializeState(state);

    expect(serialized).not.toContain('<');
    expect(serialized).not.toContain('>');
    expect(serialized).not.toContain('&');
    expect(JSON.parse(serialized)).toEqual(state);
    expect(serializeState(undefined)).toBe('null');
  });

  it('runs without browser-only DOM APIs', () => {
    expect(typeof globalThis.document).toBe('undefined');
    expect(renderToString(() => jsx('p', text('no dom')))).toBe('<p>no dom</p>');
  });
});
