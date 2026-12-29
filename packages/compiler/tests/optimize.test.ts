// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { analyzeStaticJsx, isDynamicExpression } from '../src/index.js';

describe('optimize', () => {
  it.todo('classifies fully static JSX subtrees');
  it.todo('marks JSX regions that depend on runtime state as dynamic');
  it.todo('keeps the analysis conservative for unknown component calls');

  it('exposes typed analysis placeholders', () => {
    expect(typeof analyzeStaticJsx).toBe('function');
    expect(typeof isDynamicExpression).toBe('function');
  });
});
