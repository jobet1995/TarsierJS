// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { transformJsx, transformTypeScript } from '../src/index.js';

describe('transform', () => {
  it.todo('lowers JSX using the automatic runtime and the configured import source');
  it.todo('erases TypeScript-only syntax before JSX lowering');
  it.todo('preserves component props, spread attributes, and children order');
  it.todo('emits development-runtime calls when the development option is enabled');

  it('exposes typed transform placeholders', () => {
    expect(typeof transformJsx).toBe('function');
    expect(typeof transformTypeScript).toBe('function');
  });
});
