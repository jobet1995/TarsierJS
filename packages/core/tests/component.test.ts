// @vitest-environment node

import { describe, expect, it } from 'vitest';
import type { Component, ComponentReturn } from '../src/index.js';

describe('component', () => {
  it.todo('passes typed props to function components during rendering');
  it.todo('treats a component that returns null as rendering nothing');
  it.todo('supports components composed from other components');

  it('accepts a plain function as a component without a wrapper helper', () => {
    const Empty: Component = () => null;
    const result: ComponentReturn = Empty({});
    expect(result).toBeNull();
  });
});
