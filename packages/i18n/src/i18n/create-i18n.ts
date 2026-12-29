// Reactive internationalization controller backed by @tarsierjs/reactivity.
import { createSignal } from '@tarsierjs/reactivity';
import { formatMessage } from '../format/format-message.js';
import type { I18n, I18nOptions, MessageCatalog, TranslationParams } from './i18n-types.js';

function lookupMessage(catalog: MessageCatalog | undefined, key: string): string | undefined {
  if (catalog === undefined) return undefined;
  if (!Object.prototype.hasOwnProperty.call(catalog, key)) return undefined;
  const message = catalog[key];
  return typeof message === 'string' ? message : undefined;
}

/**
 * Creates a reactive i18n controller.
 *
 * The active locale is a signal accessor, so any reactive read that calls
 * `t()` (or reads `locale()`) updates when `setLocale` is called. Lookups use
 * the active locale catalog, then the optional fallback locale, then the key
 * itself.
 */
export function createI18n(options: I18nOptions): I18n {
  const messages = options.messages;
  const fallbackLocale = options.fallbackLocale;
  const locales = Object.freeze(Object.keys(messages));
  const [locale, setLocaleSignal] = createSignal(options.locale, { name: 'i18n.locale' });

  function translate(key: string, params?: TranslationParams): string {
    const activeLocale = locale();
    const message =
      lookupMessage(messages[activeLocale], key) ??
      (fallbackLocale === undefined ? undefined : lookupMessage(messages[fallbackLocale], key));

    if (message === undefined) return key;
    return params === undefined ? formatMessage(message) : formatMessage(message, params);
  }

  return {
    locale,

    locales,

    setLocale(nextLocale: string): void {
      setLocaleSignal(nextLocale);
    },

    t(key: string, params?: TranslationParams): string {
      return translate(key, params);
    },
  };
}
