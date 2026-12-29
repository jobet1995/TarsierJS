// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createForm } from '../src/index.js';

describe('createForm', () => {
  it.todo('initialises field state from initialValues');
  it.todo('updates values and dirty/touched state through setValue and setTouched');
  it.todo('exposes reactive field state backed by @tarsier/reactivity signals');
  it.todo('runs validators in order and stores the first error message');
  it.todo('runs async validators and prevents submission while invalid');
  it.todo('calls onSubmit with typed values when validation succeeds');
  it.todo('restores initial values and clears errors on reset');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createForm({ initialValues: { name: '' } })).toThrowError(
      /createForm\(\) is not implemented/i,
    );
  });
});
