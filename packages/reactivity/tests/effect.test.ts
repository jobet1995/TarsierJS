// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createEffect, createRoot, createSignal, onCleanup, untrack } from '../src/index.js';

describe('effect', () => {
  it('runs immediately and tracks signals read during execution', () => {
    const [count, setCount] = createSignal(2);
    const seen: number[] = [];

    createRoot((dispose) => {
      createEffect(() => {
        seen.push(count());
      });

      expect(seen).toEqual([2]);
      setCount(5);
      expect(seen).toEqual([2, 5]);
      dispose();
    });
  });

  it('re-runs when a tracked signal changes', () => {
    const [first, setFirst] = createSignal('a');
    const [second, setSecond] = createSignal('x');
    let runs = 0;
    let snapshot = '';

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        snapshot = `${first()}:${second()}`;
      });

      setFirst('b');
      setSecond('y');
      expect(runs).toBe(3);
      expect(snapshot).toBe('b:y');
      dispose();
    });
  });

  it('runs cleanup callbacks before each re-run and on disposal', () => {
    const [count, setCount] = createSignal(0);
    const events: string[] = [];

    createRoot((dispose) => {
      createEffect(() => {
        const value = count();
        events.push(`run:${value}`);
        onCleanup(() => {
          events.push(`cleanup:${value}`);
        });
        return () => {
          events.push(`returned:${value}`);
        };
      });

      setCount(1);
      expect(events).toEqual(['run:0', 'returned:0', 'cleanup:0', 'run:1']);

      dispose();
      expect(events).toEqual([
        'run:0',
        'returned:0',
        'cleanup:0',
        'run:1',
        'returned:1',
        'cleanup:1',
      ]);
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
        untrack(() => {
          ignored();
        });
      });

      expect(runs).toBe(1);
      setIgnored(1);
      expect(runs).toBe(1);
      setTracked(1);
      expect(runs).toBe(2);
      dispose();
    });
  });
});
