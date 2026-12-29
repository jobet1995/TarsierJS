// @vitest-environment node

import { describe, expect, it } from 'vitest';
import {
  createEffect,
  createRoot,
  createSignal,
  getOwner,
  onCleanup,
  runWithOwner,
} from '../src/index.js';

describe('owner', () => {
  it('reports no active owner outside of a root', () => {
    expect(getOwner()).toBeNull();
  });

  it('creates a root owner that is visible through getOwner', () => {
    const outerOwner = getOwner();
    let insideOwner: ReturnType<typeof getOwner> = null;

    const result = createRoot((dispose) => {
      insideOwner = getOwner();
      expect(typeof dispose).toBe('function');
      return 'root result';
    });

    expect(result).toBe('root result');
    expect(insideOwner).not.toBeNull();
    expect(insideOwner).not.toBe(outerOwner);
    expect(getOwner()).toBeNull();
  });

  it('disposes child effects and cleanups when the root is disposed', () => {
    const [count, setCount] = createSignal(0);
    const events: string[] = [];
    let runs = 0;

    const dispose = createRoot((disposeRoot) => {
      createEffect(() => {
        runs += 1;
        count();
      });
      onCleanup(() => {
        events.push('cleanup');
      });
      return disposeRoot;
    });

    setCount(1);
    expect(runs).toBe(2);

    dispose();
    dispose(); // idempotent
    setCount(2);
    expect(runs).toBe(2);
    expect(events).toEqual(['cleanup']);
  });

  it('runs work under another owner and restores the previous owner', () => {
    let outerOwner: ReturnType<typeof getOwner> = null;
    let innerOwner: ReturnType<typeof getOwner> = null;
    let restoredOwner: ReturnType<typeof getOwner> = null;
    let innerCleaned = false;

    createRoot((disposeOuter) => {
      outerOwner = getOwner();

      createRoot((disposeInner) => {
        innerOwner = getOwner();
        runWithOwner(innerOwner, () => {
          onCleanup(() => {
            innerCleaned = true;
          });
        });
        return disposeInner;
      });

      restoredOwner = getOwner();
      expect(restoredOwner).toBe(outerOwner);
      disposeOuter();
    });

    expect(outerOwner).not.toBeNull();
    expect(innerOwner).not.toBeNull();
    expect(innerOwner).not.toBe(outerOwner);
    expect(innerCleaned).toBe(true);
  });

  it('runs onCleanup callbacks registered under the active owner in reverse order', () => {
    const order: number[] = [];
    const dispose = createRoot((disposeRoot) => {
      onCleanup(() => order.push(1));
      onCleanup(() => order.push(2));
      onCleanup(() => order.push(3));
      return disposeRoot;
    });

    dispose();
    expect(order).toEqual([3, 2, 1]);
  });
});
