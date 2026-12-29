// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { email, maxLength, minLength, pattern, required } from '../src/index.js';

describe('validators', () => {
  it.todo('required rejects empty strings, null, undefined, and empty arrays');
  it.todo('minLength and maxLength enforce inclusive string length bounds');
  it.todo('pattern matches regular expressions and reports custom messages');
  it.todo('email accepts valid addresses and rejects malformed ones');
  it.todo('validators return structured ValidationResult values');

  it('fails loudly while placeholder implementations are in place', () => {
    expect(() => required()).toThrowError(/required\(\) is not implemented/i);
    expect(() => minLength(3)).toThrowError(/minLength\(\) is not implemented/i);
    expect(() => maxLength(10)).toThrowError(/maxLength\(\) is not implemented/i);
    expect(() => pattern(/^[a-z]+$/)).toThrowError(/pattern\(\) is not implemented/i);
    expect(() => email()).toThrowError(/email\(\) is not implemented/i);
  });
});
