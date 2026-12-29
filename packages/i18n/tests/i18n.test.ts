// @vitest-environment node
import { createEffect, createRoot } from '@jobet1995/reactivity';
import { describe, expect, it } from 'vitest';
import { createI18n } from '../src/index.js';

const options = {
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en: { greeting: 'Hello, {name}!', onlyEnglish: 'Only in English' },
    fil: { greeting: 'Kumusta, {name}!' },
  },
};

describe('createI18n', () => {
  it('exposes a reactive locale accessor backed by @jobet1995/reactivity', () => {
    const i18n = createI18n(options);

    createRoot((dispose) => {
      const seen: string[] = [];
      createEffect(() => {
        seen.push(i18n.locale());
      });

      expect(seen).toEqual(['en']);
      i18n.setLocale('fil');
      expect(seen).toEqual(['en', 'fil']);
      i18n.setLocale('fil');
      expect(seen).toEqual(['en', 'fil']);
      dispose();
    });
  });

  it('reactively updates translations when the locale changes', () => {
    const i18n = createI18n(options);

    createRoot((dispose) => {
      const seen: string[] = [];
      createEffect(() => {
        seen.push(i18n.t('greeting', { name: 'Tarsier' }));
      });

      expect(seen).toEqual(['Hello, Tarsier!']);
      i18n.setLocale('fil');
      expect(seen).toEqual(['Hello, Tarsier!', 'Kumusta, Tarsier!']);
      dispose();
    });
  });

  it('switches locales with setLocale and exposes available locales', () => {
    const i18n = createI18n(options);

    expect(i18n.locale()).toBe('en');
    expect(i18n.locales).toEqual(['en', 'fil']);
    expect(i18n.t('greeting', { name: 'Ada' })).toBe('Hello, Ada!');

    i18n.setLocale('fil');
    expect(i18n.locale()).toBe('fil');
    expect(i18n.t('greeting', { name: 'Ada' })).toBe('Kumusta, Ada!');
  });

  it('translates keys for the active locale and interpolates parameters', () => {
    const i18n = createI18n({
      locale: 'en',
      messages: {
        en: {
          summary: '{name} has {count} new messages',
          plain: 'No placeholders',
        },
      },
    });

    expect(i18n.t('plain')).toBe('No placeholders');
    expect(i18n.t('summary', { name: 'Ada', count: 3 })).toBe('Ada has 3 new messages');
    expect(i18n.t('summary', { name: 'Ada' })).toBe('Ada has {count} new messages');
  });

  it('falls back to fallbackLocale and then the key when a message is missing', () => {
    const i18n = createI18n(options);
    i18n.setLocale('fil');

    expect(i18n.t('onlyEnglish')).toBe('Only in English');
    expect(i18n.t('missing.key')).toBe('missing.key');
    expect(i18n.t('missing.key', { name: 'Ada' })).toBe('missing.key');

    const noFallback = createI18n({
      locale: 'fil',
      messages: { fil: {}, en: { greeting: 'Hello' } },
    });
    expect(noFallback.t('greeting')).toBe('greeting');

    const unknownLocale = createI18n({
      locale: 'de',
      fallbackLocale: 'en',
      messages: { en: { greeting: 'Hello' } },
    });
    expect(unknownLocale.t('greeting')).toBe('Hello');
  });

  it('preserves empty translations instead of falling back', () => {
    const i18n = createI18n({
      locale: 'fil',
      fallbackLocale: 'en',
      messages: {
        en: { label: 'Label' },
        fil: { label: '' },
      },
    });

    expect(i18n.t('label')).toBe('');
  });

  it('lists available locales from the provided message catalogs', () => {
    const i18n = createI18n({
      locale: 'en',
      messages: {
        en: { a: 'A' },
        fil: { a: 'A-fil' },
        es: { a: 'A-es' },
      },
    });

    expect(i18n.locales).toEqual(['en', 'fil', 'es']);
  });
});
