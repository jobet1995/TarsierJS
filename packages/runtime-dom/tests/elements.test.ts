import { describe, expect, it } from 'vitest';
import { createElement, createFragment, createTextNode } from '../src/index.js';

describe('elements', () => {
  it.todo('creates HTML elements with the expected tag name');
  it.todo('creates SVG elements in the SVG namespace');
  it.todo('creates text nodes for string and numeric values');
  it.todo('creates document fragments for fragment mounts');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createElement('div')).toThrowError(/createElement\(\) is not implemented/i);
    expect(() => createTextNode('hello')).toThrowError(/createTextNode\(\) is not implemented/i);
    expect(() => createFragment()).toThrowError(/createFragment\(\) is not implemented/i);
  });
});
