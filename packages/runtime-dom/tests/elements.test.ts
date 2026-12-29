import { describe, expect, it } from 'vitest';
import { createElement, createFragment, createTextNode, insert } from '../src/index.js';

describe('elements', () => {
  it('creates HTML elements with the expected tag name', () => {
    const element = createElement('div');
    expect(element.tagName).toBe('DIV');
    expect(element.namespaceURI).toBe('http://www.w3.org/1999/xhtml');
  });

  it('creates SVG elements in the SVG namespace', () => {
    const svg = createElement('svg');
    const circle = createElement('circle');
    expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(circle.namespaceURI).toBe('http://www.w3.org/2000/svg');
  });

  it('creates text nodes for string values', () => {
    const node = createTextNode('hello');
    expect(node.nodeType).toBe(Node.TEXT_NODE);
    expect(node.data).toBe('hello');
  });

  it('creates document fragments for fragment mounts', () => {
    const fragment = createFragment();
    const child = createTextNode('fragment child');
    fragment.appendChild(child);
    expect(fragment.nodeType).toBe(Node.DOCUMENT_FRAGMENT_NODE);
    expect(fragment.childNodes).toHaveLength(1);
    expect(fragment.textContent).toBe('fragment child');
  });

  it('inserts nodes relative to an anchor or appends when absent', () => {
    const parent = createElement('div');
    const first = createTextNode('first');
    const second = createTextNode('second');
    const third = createTextNode('third');

    insert(parent, first);
    insert(parent, second);
    insert(parent, third, second);

    expect(Array.from(parent.childNodes).map((node) => node.textContent)).toEqual([
      'first',
      'third',
      'second',
    ]);
  });
});
