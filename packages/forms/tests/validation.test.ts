// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { email, maxLength, minLength, pattern, required } from '../src/index.js';

describe('validators', () => {
  it('required rejects empty strings, null, undefined, and empty arrays', () => {
    const validate = required();

    expect(validate('')).toEqual({
      valid: false,
      message: 'This field is required.',
    });
    expect(validate('   ').valid).toBe(false);
    expect(validate(null).valid).toBe(false);
    expect(validate(undefined).valid).toBe(false);
    expect(validate([]).valid).toBe(false);
    expect(validate('hello')).toEqual({ valid: true });
    expect(validate([1]).valid).toBe(true);
    expect(validate(0).valid).toBe(true);
    expect(validate(false).valid).toBe(true);
  });

  it('accepts custom required messages and returns structured results', () => {
    const validate = required('Name is mandatory.');

    expect(validate('')).toEqual({ valid: false, message: 'Name is mandatory.' });
    expect(validate('Ada')).toEqual({ valid: true });
  });

  it('minLength and maxLength enforce inclusive string length bounds', () => {
    const minimum = minLength(3);
    const maximum = maxLength(5);

    expect(minimum('ab').valid).toBe(false);
    expect(minimum('abc').valid).toBe(true);
    expect(minimum('abcd').valid).toBe(true);
    expect(maximum('abcde').valid).toBe(true);
    expect(maximum('abcdef').valid).toBe(false);

    expect(minLength(3, 'Too short.')('ab')).toEqual({
      valid: false,
      message: 'Too short.',
    });
    expect(maxLength(5, 'Too long.')('abcdef')).toEqual({
      valid: false,
      message: 'Too long.',
    });
  });

  it('pattern matches regular expressions and reports custom messages', () => {
    const slug = pattern(/^[a-z]+(?:-[a-z]+)*$/, 'Use lowercase words.');

    expect(slug('valid-slug')).toEqual({ valid: true });
    expect(slug('Invalid Slug')).toEqual({
      valid: false,
      message: 'Use lowercase words.',
    });

    const globalPattern = pattern(/^[a-z]+$/g);
    expect(globalPattern('abc').valid).toBe(true);
    expect(globalPattern('def').valid).toBe(true);
    expect(globalPattern('123').valid).toBe(false);
  });

  it('email accepts valid addresses and rejects malformed ones', () => {
    const validate = email();

    expect(validate('user@example.com')).toEqual({ valid: true });
    expect(validate('first.last+tag@sub.example.org')).toEqual({ valid: true });
    expect(validate('user@example').valid).toBe(false);
    expect(validate('@example.com').valid).toBe(false);
    expect(validate('user name@example.com').valid).toBe(false);
    expect(validate('user@example..com').valid).toBe(false);
    expect(validate('').valid).toBe(false);
    expect(email('Enter a real email.')('bad')).toEqual({
      valid: false,
      message: 'Enter a real email.',
    });
  });

  it('validators return structured ValidationResult values', () => {
    const results = [
      required()('value'),
      required()(''),
      minLength(2)('a'),
      maxLength(2)('abc'),
      pattern(/^\d+$/)('123'),
      pattern(/^\d+$/)('abc'),
      email()('a@b.co'),
      email()('nope'),
    ];

    for (const result of results) {
      expect(typeof result).toBe('object');
      expect(typeof result.valid).toBe('boolean');
      if (!result.valid) {
        expect(typeof result.message).toBe('string');
        expect(result.message?.length).toBeGreaterThan(0);
      } else {
        expect(result.message).toBeUndefined();
      }
    }
  });
});
