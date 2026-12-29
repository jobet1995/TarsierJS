// Public types for Tarsier.js internationalization.
import type { Accessor } from '@jobet1995/reactivity';

/** Message catalog keyed by message id (for example `"nav.home"`). */
export type MessageCatalog = Readonly<Record<string, string>>;

/** Values interpolated into a message template as `{name}` placeholders. */
export type TranslationParams = Readonly<Record<string, string | number>>;

/** Options for `createI18n`. */
export interface I18nOptions {
  /** Initial active locale (for example `"en"`). */
  readonly locale: string;
  /** Fallback locale used when a key is missing, if any. */
  readonly fallbackLocale?: string;
  /** Message catalogs keyed by locale. */
  readonly messages: Readonly<Record<string, MessageCatalog>>;
}

/** Reactive internationalization controller. */
export interface I18n {
  /** Reactive read of the active locale. */
  readonly locale: Accessor<string>;
  /** Locales that have a message catalog. */
  readonly locales: readonly string[];
  /** Switches the active locale. */
  setLocale(locale: string): void;
  /** Translates `key` for the active locale, interpolating `params`. */
  t(key: string, params?: TranslationParams): string;
}
