// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { onCleanup as reactivityOnCleanup } from '@tarsier/reactivity';
import { onCleanup, onMount } from '../src/index.js';

describe('lifecycle', () => {
  it.todo('runs onMount callbacks after the component is attached to the DOM');
  it.todo('runs onCleanup callbacks before re-rendering and on unmount');

  it('re-exports onCleanup from @tarsier/reactivity without a second implementation', () => {
    expect(onCleanup).toBe(reactivityOnCleanup);
  });

  it('fails loudly while onMount is still a placeholder', () => {
    expect(() => onMount(() => undefined)).toThrowError(/onMount\(\) is not implemented/i);
  });
});
