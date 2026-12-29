// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createEffect, createRoot, createSignal } from '../src/index.js';

describe('signal', () => {
  it('returns a getter and setter initialised with the starting value', () => {
    const [count, setCount] = createSignal(0);

    expect(count()).toBe(0);
    expect(setCount(1)).toBe(1);
    expect(count()).toBe(1);
  });

  it('updates through both the value and updater forms of the setter', () => {
    const [count, setCount] = createSignal(1);

    expect(setCount((value) => value + 2)).toBe(3);
    expect(count()).toBe(3);
    expect(setCount(10)).toBe(10);
    expect(count()).toBe(10);
  });

  it('notifies subscribers only when the value changes', () => {
    const [count, setCount] = createSignal(0);
    let runs = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        count();
      });

      expect(runs).toBe(1);
      setCount(0);
      expect(runs).toBe(1);
      setCount(1);
      expect(runs).toBe(2);
      setCount(1);
      expect(runs).toBe(2);
      dispose();
    });
  });

  it('supports custom equality checks', () => {
    const [value, setValue] = createSignal(
      { id: 1, label: 'first' },
      { equals: (previous, next) => previous.id === next.id },
    );
    let runs = 0;

    createRoot((dispose) => {
      createEffect(() => {
        runs += 1;
        value();
      });

      setValue({ id: 1, label: 'changed label but same id' });
      expect(runs).toBe(1);
      expect(value().label).toBe('first');

      setValue({ id: 2, label: 'new id' });
      expect(runs).toBe(2);
      expect(value().label).toBe('new id');
      dispose();
    });
  });
});
