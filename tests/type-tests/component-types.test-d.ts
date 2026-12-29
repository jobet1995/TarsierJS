import { describe, expectTypeOf, it } from 'vitest';
import type {
  AnyComponent,
  Component,
  ComponentProps,
  ComponentReturn,
  CSSProperties,
  TarsierElement,
} from '@tarsierjs/core';
import type { JSX } from '@tarsierjs/core/jsx-runtime';
import type { GreetingProps } from '../fixtures/basic-component';
import { Greeting } from '../fixtures/basic-component';

describe('component types', () => {
  it('types a function component and its return value', () => {
    expectTypeOf(Greeting).toBeFunction();
    expectTypeOf(Greeting).returns.toEqualTypeOf<JSX.Element>();
    expectTypeOf<JSX.Element>().toEqualTypeOf<TarsierElement>();
    expectTypeOf<ComponentReturn>().toEqualTypeOf<TarsierElement | null>();
    expectTypeOf(Greeting).toMatchTypeOf<AnyComponent>();
  });

  it('extracts the props type of a component', () => {
    expectTypeOf<ComponentProps<typeof Greeting>>().toEqualTypeOf<GreetingProps>();
  });

  it('accepts components that return an element or null', () => {
    const Nullable: Component<{ readonly label: string }> = (props) =>
      props.label.length > 0 ? ({} as TarsierElement) : null;
    expectTypeOf(Nullable).toMatchTypeOf<Component<{ readonly label: string }>>();
  });

  it('types style objects', () => {
    const style: CSSProperties = { color: 'tomato', fontSize: 16, margin: null };
    expectTypeOf(style).toMatchTypeOf<CSSProperties>();
  });

  it('rejects components with invalid return types', () => {
    // @ts-expect-error -- components must return a TarsierElement or null
    const invalid: Component = () => 'not an element';
    void invalid;
  });
});
