// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createContext, useContext } from '../src/index.js';
import { createComponentScope, runWithComponentScope } from '../src/internal/component-context.js';

describe('context', () => {
  it('returns the default value when no provider is present', () => {
    const Theme = createContext('light');
    expect(useContext(Theme)).toBe('light');
    expect(typeof Theme.id).toBe('symbol');
    expect(typeof Theme.Provider).toBe('function');
  });

  it('reads the nearest provider value for consumers', () => {
    const Theme = createContext('light');
    const outer = createComponentScope(new Map([[Theme.id, 'dark']]));
    const inner = createComponentScope(new Map([[Theme.id, 'sepia']]));

    expect(runWithComponentScope(outer, () => useContext(Theme))).toBe('dark');
    expect(
      runWithComponentScope(outer, () => runWithComponentScope(inner, () => useContext(Theme))),
    ).toBe('sepia');
    expect(useContext(Theme)).toBe('light');
  });

  it('supports independent contexts in the same scope', () => {
    const Theme = createContext('light');
    const Locale = createContext('en');
    const scope = createComponentScope(
      new Map<symbol, unknown>([
        [Theme.id, 'dark'],
        [Locale.id, 'fil'],
      ]),
    );

    expect(runWithComponentScope(scope, () => [useContext(Theme), useContext(Locale)])).toEqual([
      'dark',
      'fil',
    ]);
  });
});
