// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { hydrate } from '../src/index.js';

describe('hydrate hook availability', () => {
  it('throws a descriptive error when @jobet1995/runtime-dom has not been loaded', () => {
    expect(() => hydrate(() => null, {})).toThrowError(/requires @jobet1995\/runtime-dom/i);
  });
});
