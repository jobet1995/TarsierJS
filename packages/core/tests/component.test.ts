// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { Fragment, jsx, jsxs } from '../src/jsx-runtime/index.js';
import type { Component, ComponentReturn } from '../src/index.js';

describe('component', () => {
  it('accepts a plain function as a component without a wrapper helper', () => {
    const Empty: Component = () => null;
    const result: ComponentReturn = Empty({});
    expect(result).toBeNull();
  });

  it('creates element descriptors for automatic JSX calls', () => {
    const Child = () => jsx('span', { children: 'child' });
    const element = jsxs('section', {
      id: 'root',
      key: 'main',
      children: [jsx('h1', { children: 'Title' }), jsx(Child, {})],
    });

    expect(element).toMatchObject({
      $$typeof: Symbol.for('tarsier.element'),
      type: 'section',
      key: 'main',
    });
  });

  it('creates fragment descriptors with preserved children', () => {
    const element = jsxs(Fragment, { children: ['a', 'b'] });

    expect(element).toMatchObject({
      type: Fragment,
      props: { children: ['a', 'b'] },
    });
  });

  it('strips the key from component props', () => {
    const element = jsx('div', { key: 'row', id: 'x', children: 'hello' });

    expect(element).toMatchObject({ key: 'row' });
    const props = (element as unknown as { props: Record<string, unknown> }).props;
    expect(Object.prototype.hasOwnProperty.call(props, 'key')).toBe(false);
  });
});
