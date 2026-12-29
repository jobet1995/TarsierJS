// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createI18n } from '../src/index.js';

const options = {
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en: { greeting: 'Hello, {name}!' },
    fil: { greeting: 'Kumusta, {name}!' },
  },
};

describe('createI18n', () => {
  it.todo('exposes a reactive locale accessor backed by @tarsier/reactivity');
  it.todo('switches locales with setLocale and exposes available locales');
  it.todo('translates keys for the active locale and interpolates parameters');
  it.todo('falls back to fallbackLocale and then the key when a message is missing');
  it.todo('lists available locales from the provided message catalogs');

  it('fails loudly while the placeholder implementation is in place', () => {
    expect(() => createI18n(options)).toThrowError(/createI18n\(\) is not implemented/i);
  });
});
