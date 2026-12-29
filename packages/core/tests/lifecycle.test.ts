// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { onCleanup as reactivityOnCleanup } from '@jobet1995/reactivity';
import { onCleanup, onMount } from '../src/index.js';
import { createComponentScope, runWithComponentScope } from '../src/internal/component-context.js';

describe('lifecycle', () => {
  it('re-exports onCleanup from @jobet1995/reactivity without a second implementation', () => {
    expect(onCleanup).toBe(reactivityOnCleanup);
  });

  it('registers onMount callbacks during a component render', () => {
    const scope = createComponentScope();
    const calls: string[] = [];

    runWithComponentScope(scope, () => {
      onMount(() => calls.push('mounted'));
    });

    expect(calls).toEqual([]);
    expect(scope.mountHooks).toHaveLength(1);

    scope.mounted = true;
    for (const hook of scope.mountHooks.splice(0)) hook();
    expect(calls).toEqual(['mounted']);
  });

  it('ignores onMount after the component has mounted', () => {
    const scope = createComponentScope();
    scope.mounted = true;

    runWithComponentScope(scope, () => {
      onMount(() => undefined);
    });

    expect(scope.mountHooks).toHaveLength(0);
  });

  it('throws when onMount is called outside component rendering', () => {
    expect(() => onMount(() => undefined)).toThrowError(/during component rendering/i);
  });
});
