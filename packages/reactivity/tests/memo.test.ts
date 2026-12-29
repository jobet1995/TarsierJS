// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createMemo } from '../src/index.js';

describe('memo', () => {
  it.todo('computes its initial value from the signals it reads');
  it.todo('recomputes only when a tracked dependency changes');
  it.todo('notifies dependents only when the computed value changes');
  it.todo('works inside an owner and is disposed with it');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createMemo(() => 1)).toThrowError(/createMemo\(\) is not implemented/i);
  });
});
