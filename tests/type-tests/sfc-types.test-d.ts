import { describe, expectTypeOf, it } from 'vitest';
import { compileSfc, parseSfc } from '@jobet1995/compiler';
import type {
  SfcCompileResult,
  SfcDescriptor,
  SfcStyleBlock,
  SfcStyleMode,
} from '@jobet1995/compiler';

describe('single-file component types', () => {
  it('types SFC parsing and compilation', () => {
    expectTypeOf(parseSfc).parameter(0).toEqualTypeOf<string>();
    expectTypeOf(parseSfc).parameter(1).toEqualTypeOf<string | undefined>();
    expectTypeOf(parseSfc).returns.toEqualTypeOf<SfcDescriptor>();
    expectTypeOf(compileSfc).returns.toEqualTypeOf<SfcCompileResult>();
  });

  it('types the code-first descriptor and optional style section', () => {
    expectTypeOf<SfcDescriptor['code']>().toEqualTypeOf<string>();
    expectTypeOf<SfcDescriptor['style']>().toEqualTypeOf<SfcStyleBlock | null>();
    expectTypeOf<SfcStyleMode>().toEqualTypeOf<'scoped' | 'global'>();
    expectTypeOf<SfcStyleBlock['mode']>().toEqualTypeOf<SfcStyleMode>();
    expectTypeOf<SfcStyleBlock['content']>().toEqualTypeOf<string>();
    expectTypeOf<SfcCompileResult['css']>().toEqualTypeOf<string | null>();
  });
});
