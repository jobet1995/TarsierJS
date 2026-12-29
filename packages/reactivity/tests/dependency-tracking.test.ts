// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createEffect, createRoot, createSignal, untrack } from '../src/index.js';

describe('dependency tracking', () => {
  it('tracks signals read conditionally during an effect run', () => {
    const [useFirst, setUseFirst] = createSignal(true);
    const [first, setFirst] = createSignal('first');
    const [second, setSecond] = createSignal('second');
    const seen: string[] = [];

    createRoot((dispose) => {
      createEffect(() => {
        seen.push(useFirst() ? first() : second());
      });

      expect(seen).toEqual(['first']);
      setSecond('second updated');
      expect(seen).toEqual(['first']);
      setFirst('first updated');
      expect(seen).toEqual(['first', 'first updated']);

      setUseFirst(false);
      expect(seen).toEqual(['first', 'first updated', 'second updated']);
      setFirst('ignored now');
      expect(seen).toEqual(['first', 'first updated', 'second updated']);
      setSecond('second final');
      expect(seen).toEqual(['first', 'first updated', 'second updated', 'second final']);
      dispose();
    });
  });

  it('drops dependencies that are no longer read after a re-run', () => {
    const [selected, setSelected] = createSignal<'a' | 'b'>('a');
    const [a, setA] = createSignal(1);
    const [b, setB] = createSignal(2);
    let runs = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        if (selected() === 'a') a();
        else b();
      });

      expect(runs).toBe(1);
      setSelected('b');
      expect(runs).toBe(2);
      setA(10);
      expect(runs).toBe(2);
      setB(20);
      expect(runs).toBe(3);
      dispose();
    });
  });

  it('does not subscribe to signals read inside untrack', () => {
    const [tracked, setTracked] = createSignal(0);
    const [ignored, setIgnored] = createSignal(0);
    let runs = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        tracked();
        untrack(() => ignored());
      });

      setIgnored(1);
      expect(runs).toBe(1);
      setTracked(1);
      expect(runs).toBe(2);
      dispose();
    });
  });

  it('does not track signals read while no observer is active', () => {
    const [count, setCount] = createSignal(0);
    let runs = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        count();
      });

      // A plain read outside an effect does not create a subscription.
      expect(count()).toBe(0);
      expect(untrack(() => count())).toBe(0);
      setCount(1);
      expect(runs).toBe(2);
      dispose();
    });
  });
});
