// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createEffect, createMemo, createRoot, createSignal } from '../src/index.js';

describe('memo', () => {
  it('computes its initial value from the signals it reads', () => {
    const [count] = createSignal(3);
    const doubled = createMemo(() => count() * 2);

    expect(doubled()).toBe(6);
  });

  it('recomputes only when a tracked dependency changes', () => {
    const [count, setCount] = createSignal(1);
    const [, setUnrelated] = createSignal(0);
    let computations = 0;
    const doubled = createMemo(() => {
      computations += 1;
      return count() * 2;
    });

    expect(computations).toBe(1);
    expect(doubled()).toBe(2);

    setUnrelated(1);
    expect(computations).toBe(1);

    setCount(2);
    expect(computations).toBe(2);
    expect(doubled()).toBe(4);
  });

  it('notifies dependents only when the computed value changes', () => {
    const [count, setCount] = createSignal(0);
    let computations = 0;
    let effectRuns = 0;
    const parity = createMemo(() => {
      computations += 1;
      return count() % 2;
    });

    createRoot((dispose) => {
      createEffect(() => {
        effectRuns += 1;
        parity();
      });

      expect(effectRuns).toBe(1);
      setCount(2);
      expect(computations).toBe(2);
      expect(effectRuns).toBe(1);

      setCount(3);
      expect(computations).toBe(3);
      expect(effectRuns).toBe(2);
      dispose();
    });
  });

  it('works inside an owner and is disposed with it', () => {
    const [count, setCount] = createSignal(1);
    let computations = 0;
    let effectRuns = 0;

    const dispose = createRoot((disposeRoot) => {
      const doubled = createMemo(() => {
        computations += 1;
        return count() * 2;
      });

      createEffect(() => {
        effectRuns += 1;
        doubled();
      });

      expect(doubled()).toBe(2);
      return disposeRoot;
    });

    expect(computations).toBe(1);
    expect(effectRuns).toBe(1);
    dispose();

    setCount(2);
    expect(computations).toBe(1);
    expect(effectRuns).toBe(1);
  });

  it('supports custom equality checks', () => {
    const [name, setName] = createSignal('ada');
    const lower = createMemo(() => name().toLowerCase(), {
      equals: (previous, next) => previous === next,
    });
    let runs = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        lower();
      });

      setName('ADA');
      expect(runs).toBe(1);
      expect(lower()).toBe('ada');

      setName('Grace');
      expect(runs).toBe(2);
      expect(lower()).toBe('grace');
      dispose();
    });
  });
});
