// @vitest-environment node
import { createEffect, createRoot } from '@jobet1995/reactivity';
import { describe, expect, it, vi } from 'vitest';
import { createStore } from '../src/index.js';

describe('createStore', () => {
  it('exposes a reactive state accessor initialised from initialState', () => {
    const initialState = { count: 0, label: 'idle' };
    const store = createStore({ name: 'counter', initialState });

    expect(store.name).toBe('counter');
    expect(store.state()).toEqual({ count: 0, label: 'idle' });
    expect(store.state()).not.toBe(initialState);

    createRoot((dispose) => {
      const seen: number[] = [];
      createEffect(() => {
        seen.push(store.state().count);
      });
      expect(seen).toEqual([0]);
      store.setState({ count: 1 });
      expect(seen).toEqual([0, 1]);
      store.setState({ count: 1 });
      expect(seen).toEqual([0, 1]);
      dispose();
    });
  });

  it('merges partial updates immutably through setState', () => {
    const user = { id: 'u1' };
    const store = createStore({
      name: 'session',
      initialState: { count: 0, user, theme: 'light' },
    });
    const before = store.state();

    store.setState({ count: 1 });
    const after = store.state();

    expect(after).toEqual({ count: 1, user, theme: 'light' });
    expect(after).not.toBe(before);
    expect(before).toEqual({ count: 0, user, theme: 'light' });
    expect(after.user).toBe(user);

    store.setState({ theme: 'dark' });
    expect(store.state()).toEqual({ count: 1, user, theme: 'dark' });
    expect(after.theme).toBe('light');
  });

  it('notifies subscribers only when the state actually changes', () => {
    const store = createStore({
      name: 'session',
      initialState: { userId: null as string | null, count: 0 },
    });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.setState({});
    store.setState({ userId: null });
    expect(listener).not.toHaveBeenCalled();

    store.setState({ userId: 'u1' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenLastCalledWith({ userId: 'u1', count: 0 });

    store.setState({ userId: 'u1' });
    expect(listener).toHaveBeenCalledTimes(1);

    store.setState({ userId: 'u1', count: 1 });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith({ userId: 'u1', count: 1 });

    unsubscribe();
    unsubscribe();
    store.setState({ userId: 'u2' });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('supports multiple independent subscribers', () => {
    const store = createStore({ name: 'multi', initialState: { value: 0 } });
    const a = vi.fn();
    const b = vi.fn();
    const stopA = store.subscribe(a);
    store.subscribe(b);

    store.setState({ value: 1 });
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);

    stopA();
    store.setState({ value: 2 });
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(2);
  });

  it('restores the initial state on reset', () => {
    const initialState = { items: [] as string[], active: false };
    const store = createStore({ name: 'cart', initialState });
    const listener = vi.fn();
    store.subscribe(listener);

    store.setState({ items: ['mug'], active: true });
    expect(store.state()).toEqual({ items: ['mug'], active: true });
    expect(listener).toHaveBeenCalledTimes(1);

    store.reset();
    expect(store.state()).toEqual({ items: [], active: false });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(initialState).toEqual({ items: [], active: false });

    store.reset();
    expect(listener).toHaveBeenCalledTimes(2);

    store.setState({ active: true });
    store.reset();
    expect(store.state()).toEqual({ items: [], active: false });
  });

  it('supports isolated per-request stores during server rendering', () => {
    const initialState = { userId: null as string | null };
    const requestA = createStore({ name: 'session', initialState });
    const requestB = createStore({ name: 'session', initialState });
    const listenerB = vi.fn();
    requestB.subscribe(listenerB);

    requestA.setState({ userId: 'alice' });

    expect(requestA.state()).toEqual({ userId: 'alice' });
    expect(requestB.state()).toEqual({ userId: null });
    expect(initialState).toEqual({ userId: null });
    expect(listenerB).not.toHaveBeenCalled();
    expect(requestA).not.toBe(requestB);
  });
});
