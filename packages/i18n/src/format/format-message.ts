// Message formatting placeholder.
// TODO(Phase 5): interpolate named `{placeholder}` parameters, define escaping
// and missing-parameter behaviour, and add plural/select formatting.
import type { TranslationParams } from '../i18n/i18n-types.js';

/**
 * Formats a message template with named parameters.
 *
 * @throws Error until the Phase 5 i18n layer is implemented.
 */
export function formatMessage(template: string, params?: TranslationParams): string {
  void template;
  void params;
  throw new Error('@tarsier/i18n: formatMessage() is not implemented yet.');
}
