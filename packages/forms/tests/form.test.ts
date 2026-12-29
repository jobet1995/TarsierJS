// @vitest-environment node
import { createEffect, createRoot } from '@tarsierjs/reactivity';
import { describe, expect, it, vi } from 'vitest';
import { createForm, email, required } from '../src/index.js';

describe('createForm', () => {
  it('initialises field state from initialValues', () => {
    const form = createForm({
      initialValues: { name: 'Ada', email: 'ada@example.com' },
    });

    expect(form.values()).toEqual({ name: 'Ada', email: 'ada@example.com' });
    expect(form.field('name')).toEqual({
      value: 'Ada',
      error: null,
      touched: false,
      dirty: false,
    });
    expect(form.field('email')).toEqual({
      value: 'ada@example.com',
      error: null,
      touched: false,
      dirty: false,
    });
  });

  it('updates values and dirty/touched state through setValue and setTouched', () => {
    const form = createForm({ initialValues: { name: 'Ada', role: 'viewer' } });

    form.setValue('name', 'Grace');
    expect(form.values()).toEqual({ name: 'Grace', role: 'viewer' });
    expect(form.field('name')).toEqual({
      value: 'Grace',
      error: null,
      touched: false,
      dirty: true,
    });
    expect(form.field('role').dirty).toBe(false);

    form.setTouched('name', true);
    expect(form.field('name').touched).toBe(true);
    form.setTouched('name', false);
    expect(form.field('name').touched).toBe(false);

    form.setValue('name', 'Ada');
    expect(form.field('name').dirty).toBe(false);
  });

  it('exposes reactive field state backed by @tarsierjs/reactivity signals', () => {
    const form = createForm({
      initialValues: { name: 'Ada', other: 'x' },
      validators: { name: [required()] },
    });

    createRoot((dispose) => {
      const fieldSnapshots: Array<{
        value: string;
        error: string | null;
        touched: boolean;
        dirty: boolean;
      }> = [];
      createEffect(() => {
        fieldSnapshots.push(form.field('name'));
      });

      expect(fieldSnapshots).toHaveLength(1);
      expect(fieldSnapshots[0]?.value).toBe('Ada');

      form.setValue('other', 'y');
      expect(fieldSnapshots).toHaveLength(1);

      form.setValue('name', 'Grace');
      expect(fieldSnapshots).toHaveLength(2);
      expect(fieldSnapshots[1]).toEqual({
        value: 'Grace',
        error: null,
        touched: false,
        dirty: true,
      });

      form.setTouched('name', true);
      expect(fieldSnapshots).toHaveLength(3);
      expect(fieldSnapshots[2]?.touched).toBe(true);

      dispose();
    });
  });

  it('updates values() reactively when a field changes', () => {
    const form = createForm({ initialValues: { count: 0, label: 'a' } });
    const seen: number[] = [];

    createRoot((dispose) => {
      createEffect(() => {
        seen.push(form.values().count);
      });
      expect(seen).toEqual([0]);
      form.setValue('count', 1);
      expect(seen).toEqual([0, 1]);
      form.setValue('label', 'b');
      expect(seen).toEqual([0, 1, 1]);
      dispose();
    });
  });

  it('runs validators in order and stores the first error message', async () => {
    const calls: string[] = [];
    const form = createForm({
      initialValues: { code: '' },
      validators: {
        code: [
          (value) => {
            calls.push(`sync:${value}`);
            return { valid: false, message: 'First error' };
          },
          async () => {
            calls.push('async');
            await Promise.resolve();
            return { valid: false, message: 'Second error' };
          },
          () => {
            calls.push('last');
            return { valid: true };
          },
        ],
      },
    });

    await expect(form.validate()).resolves.toBe(false);
    expect(calls).toEqual(['sync:', 'async', 'last']);
    expect(form.field('code').error).toBe('First error');
  });

  it('runs async validators in order and prevents submission while invalid', async () => {
    const order: string[] = [];
    const onSubmit = vi.fn();
    const form = createForm({
      initialValues: { name: 'ab' },
      validators: {
        name: [
          async (value) => {
            order.push(`first-start:${value}`);
            await Promise.resolve();
            order.push('first-end');
            return { valid: true };
          },
          (value) => {
            order.push('second');
            return value.length >= 3 ? { valid: true } : { valid: false, message: 'Too short' };
          },
        ],
      },
      onSubmit,
    });

    const validation = form.validate();
    expect(order).toEqual(['first-start:ab']);
    await expect(validation).resolves.toBe(false);
    expect(order).toEqual(['first-start:ab', 'first-end', 'second']);
    expect(form.field('name').error).toBe('Too short');

    await form.submit();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with typed values when validation succeeds', async () => {
    const submissions: Array<{ name: string; email: string }> = [];
    const form = createForm({
      initialValues: { name: 'Ada', email: 'ada@example.com' },
      validators: {
        name: [required()],
        email: [required(), email()],
      },
      async onSubmit(values) {
        await Promise.resolve();
        submissions.push(values);
      },
    });

    form.setValue('name', 'Grace');
    await expect(form.submit()).resolves.toBeUndefined();
    expect(submissions).toEqual([{ name: 'Grace', email: 'ada@example.com' }]);
    expect(form.field('name').error).toBeNull();
    expect(form.field('email').error).toBeNull();
  });

  it('reports validation errors for failing built-in validators', async () => {
    const form = createForm({
      initialValues: { email: '' },
      validators: { email: [required(), email()] },
    });

    await expect(form.validate()).resolves.toBe(false);
    expect(form.field('email').error).toBe('This field is required.');

    form.setValue('email', 'not-an-email');
    await expect(form.validate()).resolves.toBe(false);
    expect(form.field('email').error).toBe('Please enter a valid email address.');
  });

  it('restores initial values and clears errors on reset', async () => {
    const form = createForm({
      initialValues: { name: '' },
      validators: { name: [required()] },
    });

    await form.validate();
    expect(form.field('name').error).toBe('This field is required.');
    form.setValue('name', 'Grace');
    form.setTouched('name', true);
    expect(form.field('name').dirty).toBe(true);

    form.reset();
    expect(form.values()).toEqual({ name: '' });
    expect(form.field('name')).toEqual({
      value: '',
      error: null,
      touched: false,
      dirty: false,
    });

    form.setValue('name', 'Grace');
    form.reset();
    expect(form.values()).toEqual({ name: '' });
  });
});
