# @tarsier/i18n

> Reactive internationalization, message catalogs, and interpolation for Tarsier.js applications.

**Status:** scaffolding only (Phase 5 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `i18n/` — `createI18n` and reactive locale/message-catalog types
- `format/` — `formatMessage` for named-parameter interpolation (plural/select formatting later)

```ts
import { createI18n } from '@tarsier/i18n';

// Planned usage — createI18n currently throws "not implemented".
const i18n = createI18n({
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en: { greeting: 'Hello, {name}!' },
    fil: { greeting: 'Kumusta, {name}!' },
  },
});

i18n.t('greeting', { name: 'Tarsier' });
```

## Existing behaviour

| Export          | Kind     | Current state        |
| --------------- | -------- | -------------------- |
| `createI18n`    | function | Placeholder (throws) |
| `formatMessage` | function | Placeholder (throws) |

`I18n`, `I18nOptions`, `MessageCatalog`, and `TranslationParams` types are exported from the
package root.

## Design notes

- The active locale is intended to be backed by `@tarsier/reactivity`, so translated bindings update
  only when the locale or the referenced message changes.
- The package is platform-neutral (no `DOM` or Node types), so the same controller works during
  server rendering and in the browser.
- Locale routing (`@tarsier/router`) and serialising the active locale during SSR/hydration are
  planned integration points.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/reactivity`
