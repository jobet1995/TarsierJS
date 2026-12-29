import { describe, expectTypeOf, it } from 'vitest';
import type {
  Accessor,
  EffectCallback,
  MemoOptions,
  Owner,
  Setter,
  Signal,
  SignalOptions,
} from '@jobet1995/reactivity';
import {
  batch,
  createEffect,
  createMemo,
  createRoot,
  createSignal,
  getOwner,
  onCleanup,
  runWithOwner,
  untrack,
} from '@jobet1995/reactivity';

describe('reactivity types', () => {
  it('types signals as accessor/setter tuples', () => {
    expectTypeOf(createSignal<number>).returns.toEqualTypeOf<Signal<number>>();
    expectTypeOf<Signal<number>[0]>().toEqualTypeOf<Accessor<number>>();
    expectTypeOf<Signal<number>[1]>().toEqualTypeOf<Setter<number>>();
    expectTypeOf<Signal<number>>().toEqualTypeOf<readonly [() => number, Setter<number>]>();
  });

  it('types signal options', () => {
    const options: SignalOptions<number> = {
      equals: (previous, next) => previous === next,
      name: 'count',
    };
    expectTypeOf(options.equals).toEqualTypeOf<
      ((previous: number, next: number) => boolean) | undefined
    >();
  });

  it('types effect callbacks with optional cleanup', () => {
    expectTypeOf<EffectCallback>().toEqualTypeOf<() => void | (() => void)>();
  });

  it('types memos as read-only accessors', () => {
    const options: MemoOptions<number> = { equals: (a, b) => a === b, name: 'double' };
    void options;
    expectTypeOf(createMemo<number>).returns.toEqualTypeOf<Accessor<number>>();
  });

  it('types owners and utility helpers', () => {
    expectTypeOf<Owner>().toHaveProperty('dispose');
    expectTypeOf(createRoot<number>).returns.toEqualTypeOf<number>();
    expectTypeOf(getOwner).returns.toEqualTypeOf<Owner | null>();
    expectTypeOf(runWithOwner<number>).returns.toEqualTypeOf<number>();
    expectTypeOf(untrack<number>).returns.toEqualTypeOf<number>();
    expectTypeOf(batch<number>).returns.toEqualTypeOf<number>();
    expectTypeOf(createEffect).returns.toEqualTypeOf<void>();
    expectTypeOf(onCleanup).returns.toEqualTypeOf<void>();
  });
});
