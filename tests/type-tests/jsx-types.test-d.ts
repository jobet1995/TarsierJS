import { describe, expectTypeOf, it } from 'vitest';
import type { ComponentChildren } from '@tarsierjs/core';
import type { JSX } from '@tarsierjs/core/jsx-runtime';

describe('JSX types', () => {
  it('maps HTML intrinsic elements to typed attributes', () => {
    expectTypeOf<JSX.IntrinsicElements['button']['type']>().toEqualTypeOf<
      'button' | 'submit' | 'reset' | undefined
    >();
    expectTypeOf<JSX.IntrinsicElements['a']['href']>().toEqualTypeOf<string | undefined>();
    expectTypeOf<JSX.IntrinsicElements['input']['onInput']>().toEqualTypeOf<
      ((event: InputEvent) => void) | undefined
    >();
    expectTypeOf<JSX.IntrinsicElements['img']['loading']>().toEqualTypeOf<
      'eager' | 'lazy' | undefined
    >();
  });

  it('maps SVG intrinsic elements to typed attributes', () => {
    expectTypeOf<JSX.IntrinsicElements['svg']['viewBox']>().toEqualTypeOf<string | undefined>();
    expectTypeOf<JSX.IntrinsicElements['circle']['cx']>().toEqualTypeOf<
      string | number | undefined
    >();
  });

  it('maps generic HTML tags to shared base attributes', () => {
    expectTypeOf<JSX.IntrinsicElements['div']['id']>().toEqualTypeOf<string | undefined>();
    expectTypeOf<JSX.IntrinsicElements['div']['data-testid']>().toEqualTypeOf<unknown>();
  });

  it('types children through ElementChildrenAttribute', () => {
    expectTypeOf<JSX.ElementChildrenAttribute['children']>().toEqualTypeOf<ComponentChildren>();
  });

  it('rejects unknown attributes on intrinsic elements', () => {
    // @ts-expect-error -- `bogus` is not a valid button attribute
    const props: JSX.IntrinsicElements['button'] = { bogus: true };
    void props;
  });

  it('rejects invalid event handler parameter types', () => {
    const props: JSX.IntrinsicElements['button'] = {
      // @ts-expect-error -- click handlers receive a MouseEvent, not a KeyboardEvent
      onClick: (event: KeyboardEvent) => void event,
    };
    void props;
  });
});
