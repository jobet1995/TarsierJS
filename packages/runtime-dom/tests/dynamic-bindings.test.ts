import { describe, expect, it } from 'vitest';
import { applyRef, applyShow, createDynamicAttribute, createDynamicChild } from '../src/index.js';

describe('dynamic bindings', () => {
  it.todo('updates only the DOM node produced by a dynamic child source');
  it.todo('updates only the attribute bound to a dynamic attribute source');
  it.todo('toggles visibility for the show directive without recreating nodes');
  it.todo('assigns and clears callback and object refs');
  it.todo('disposes reactive subscriptions when bindings are torn down');

  it('fails loudly while placeholder implementations are in place', () => {
    const element = document.createElement('div');

    expect(() => createDynamicChild(element, () => 'text')).toThrowError(
      /createDynamicChild\(\) is not implemented/i,
    );
    expect(() => createDynamicAttribute(element, 'title', () => 'hello')).toThrowError(
      /createDynamicAttribute\(\) is not implemented/i,
    );
    expect(() => applyShow(element, () => true)).toThrowError(/show directive is not implemented/i);
    expect(() => applyRef(element, () => undefined)).toThrowError(
      /ref directive is not implemented/i,
    );
  });
});
