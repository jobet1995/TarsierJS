// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createRoot, getOwner, onCleanup, runWithOwner } from '../src/index.js';

describe('owner', () => {
  it.todo('creates a root owner that is visible through getOwner');
  it.todo('disposes child effects and cleanups when the root is disposed');
  it.todo('runs work under another owner and restores the previous owner');
  it.todo('runs onCleanup callbacks registered under the active owner');
  it.todo('reports no active owner outside of a root');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => getOwner()).toThrowError(/getOwner\(\) is not implemented/i);
    expect(() => createRoot(() => undefined)).toThrowError(/createRoot\(\) is not implemented/i);
    expect(() => runWithOwner(null, () => undefined)).toThrowError(
      /runWithOwner\(\) is not implemented/i,
    );
    expect(() => onCleanup(() => undefined)).toThrowError(/onCleanup\(\) is not implemented/i);
  });
});
