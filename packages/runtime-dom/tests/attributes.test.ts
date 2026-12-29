import { describe, expect, it } from 'vitest';
import { setAttribute, setClass, setProperty, setStyle } from '../src/index.js';

describe('attributes', () => {
  it.todo('sets, updates, and removes attributes on an element');
  it.todo('assigns DOM properties when appropriate');
  it.todo('reconciles string, array, and object class values');
  it.todo('reconciles string and object style values');

  it('fails loudly while placeholder implementations are in place', () => {
    const element = document.createElement('div');

    expect(() => setAttribute(element, 'id', 'app')).toThrowError(
      /setAttribute\(\) is not implemented/i,
    );
    expect(() => setProperty(element, 'textContent', 'hello')).toThrowError(
      /setProperty\(\) is not implemented/i,
    );
    expect(() => setClass(element, 'active')).toThrowError(/setClass\(\) is not implemented/i);
    expect(() => setStyle(element, { color: 'tomato' })).toThrowError(
      /setStyle\(\) is not implemented/i,
    );
  });
});
