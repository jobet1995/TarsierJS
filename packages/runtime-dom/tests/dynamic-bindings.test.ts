import { createSignal } from '@tarsierjs/reactivity';
import { describe, expect, it, vi } from 'vitest';
import {
  applyRef,
  applyShow,
  createDynamicAttribute,
  createDynamicChild,
  setAttribute,
} from '../src/index.js';

describe('dynamic bindings', () => {
  it('updates only the DOM node produced by a dynamic child source', () => {
    const parent = document.createElement('div');
    const staticSibling = document.createElement('span');
    parent.appendChild(staticSibling);

    const [value, setValue] = createSignal<string | number | null>('first');
    const dispose = createDynamicChild(parent, value);

    expect(parent.textContent).toBe('first');
    expect(parent.lastChild?.textContent).toBe('first');

    setValue(42);
    expect(parent.textContent).toBe('42');
    expect(parent.childNodes[0]).toBe(staticSibling);

    setValue(null);
    expect(parent.textContent).toBe('');
    expect(parent.childNodes).toHaveLength(1);

    setValue('after');
    expect(parent.textContent).toBe('after');
    expect(parent.childNodes[0]).toBe(staticSibling);

    dispose();
    setValue('ignored');
    expect(parent.textContent).toBe('');
  });

  it('supports an explicit anchor node for dynamic children', () => {
    const parent = document.createElement('div');
    const anchor = document.createTextNode('anchor');
    parent.appendChild(anchor);
    const [value, setValue] = createSignal('before');

    const dispose = createDynamicChild(parent, value, anchor);
    expect(parent.textContent).toBe('beforeanchor');

    setValue('updated');
    expect(parent.textContent).toBe('updatedanchor');
    dispose();
    expect(parent.textContent).toBe('anchor');
  });

  it('updates only the attribute bound to a dynamic attribute source', () => {
    const element = document.createElement('div');
    const [title, setTitle] = createSignal('hello');
    const dispose = createDynamicAttribute(element, 'title', title);

    setAttribute(element, 'data-static', 'keep');
    expect(element.getAttribute('title')).toBe('hello');

    setTitle('world');
    expect(element.getAttribute('title')).toBe('world');
    expect(element.getAttribute('data-static')).toBe('keep');

    const disposeClass = createDynamicAttribute(element, 'class', () => ({ active: true }));
    expect(element.getAttribute('class')).toBe('active');
    disposeClass();
    expect(element.getAttribute('class')).toBe('active');

    dispose();
    setTitle('ignored');
    expect(element.getAttribute('title')).toBe('world');
  });

  it('toggles visibility for the show directive without recreating nodes', () => {
    const element = document.createElement('div');
    element.style.display = 'inline';
    const [visible, setVisible] = createSignal(true);
    const dispose = applyShow(element, visible);

    expect(element.style.display).toBe('inline');
    setVisible(false);
    expect(element.style.display).toBe('none');
    setVisible(true);
    expect(element.style.display).toBe('inline');

    dispose();
    setVisible(false);
    expect(element.style.display).toBe('inline');
  });

  it('assigns and clears callback and object refs', () => {
    const element = document.createElement('div');
    const objectRef: { current: Element | null } = { current: null };
    const callback = vi.fn();

    applyRef(element, objectRef);
    expect(objectRef.current).toBe(element);
    applyRef(null, objectRef);
    expect(objectRef.current).toBeNull();

    applyRef(element, callback);
    expect(callback).toHaveBeenLastCalledWith(element);
    applyRef(null, callback);
    expect(callback).toHaveBeenLastCalledWith(null);
  });
});
