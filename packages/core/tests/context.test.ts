// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createContext, useContext } from '../src/index.js';
import type { Context } from '../src/index.js';

describe('context', () => {
  it.todo('returns the default value when no provider is present');
  it.todo('reads the nearest provider value for consumers');
  it.todo('updates consumers when a provided reactive value changes');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => createContext('light')).toThrowError(/createContext\(\) is not implemented/i);

    const context: Context<string> = {
      id: Symbol('theme'),
      defaultValue: 'light',
    };
    expect(() => useContext(context)).toThrowError(/useContext\(\) is not implemented/i);
  });
});
