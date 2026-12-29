// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { batch, createEffect, createRoot, createSignal } from '../src/index.js';

describe('batch', () => {
  it('defers effect notifications until the callback returns', () => {
    const [count, setCount] = createSignal(0);
    const events: string[] = [];

    createRoot((dispose) => {
      createEffect(() => {
        events.push(`effect:${count()}`);
      });

      batch(() => {
        setCount(1);
        events.push('inside batch');
        setCount(2);
        events.push('still inside batch');
      });

      expect(events).toEqual(['effect:0', 'inside batch', 'still inside batch', 'effect:2']);
      dispose();
    });
  });

  it('flushes each affected observer once, even after several writes', () => {
    const [first, setFirst] = createSignal(0);
    const [second, setSecond] = createSignal(0);
    let runs = 0;
    let total = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        total = first() + second();
      });

      expect(runs).toBe(1);
      batch(() => {
        setFirst(1);
        setFirst(2);
        setSecond(3);
        setFirst(4);
      });

      expect(runs).toBe(2);
      expect(total).toBe(7);
      dispose();
    });
  });

  it('returns the callback result', () => {
    const [count, setCount] = createSignal(0);
    const result = batch(() => {
      setCount(5);
      return 'result';
    });

    expect(result).toBe('result');
    expect(count()).toBe(5);
  });

  it('restores normal scheduling after nested batches complete', () => {
    const [count, setCount] = createSignal(0);
    const events: string[] = [];

    createRoot((dispose) => {
      createEffect(() => {
        events.push(`effect:${count()}`);
      });

      batch(() => {
        setCount(1);
        batch(() => {
          setCount(2);
          events.push('inner done');
        });
        events.push('outer done');
      });

      expect(events).toEqual(['effect:0', 'inner done', 'outer done', 'effect:2']);

      setCount(3);
      expect(events).toEqual(['effect:0', 'inner done', 'outer done', 'effect:2', 'effect:3']);
      dispose();
    });
  });

  it('flushes pending updates even when the callback throws', () => {
    const [count, setCount] = createSignal(0);
    let seen = -1;

    createRoot((dispose) => {
      createEffect(() => {
        seen = count();
      });

      expect(() =>
        batch(() => {
          setCount(1);
          throw new Error('batch failed');
        }),
      ).toThrowError('batch failed');

      expect(seen).toBe(1);
      dispose();
    });
  });
});
