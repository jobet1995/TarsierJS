// Internationalization controller placeholder.
// TODO(Phase 5): back the active locale with a signal from @tarsier/reactivity,
// resolve message keys with fallback-locale support, integrate message
// formatting, and plan locale negotiation/persistence.
import type { I18n, I18nOptions } from './i18n-types.js';

/**
 * Creates a reactive i18n controller.
 *
 * @throws Error until the Phase 5 i18n layer is implemented.
 */
export function createI18n(options: I18nOptions): I18n {
  void options;
  throw new Error('@tarsier/i18n: createI18n() is not implemented yet.');
}
