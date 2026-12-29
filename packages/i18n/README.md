# @tarsierjs/i18n

> Reactive locales, message catalogs, and interpolation for Tarsier.js applications.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export          | Description                                                                 |
| --------------- | --------------------------------------------------------------------------- |
| `createI18n`    | Creates a reactive locale controller from `I18nOptions`                     |
| `formatMessage` | Interpolates `{placeholder}` tokens and ICU-style plural/select expressions |

Types: `I18n`, `I18nOptions`, `MessageCatalog`, `TranslationParams`.

## Usage

```ts
import { createI18n, formatMessage } from '@tarsierjs/i18n';

const i18n = createI18n({
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en: {
      greeting: 'Hello, {name}!',
      items: '{count, plural, =0 {No items} one {# item} other {# items}}',
      role: '{role, select, admin {Admin} member {Member} other {Guest}}',
    },
    fil: { greeting: 'Kumusta, {name}!' },
  },
});

i18n.locale(); // 'en' — reactive Accessor<string>
i18n.locales; // ['en', 'fil']
i18n.t('greeting', { name: 'Tarsier' }); // 'Hello, Tarsier!'
i18n.setLocale('fil');
i18n.t('greeting', { name: 'Tarsier' }); // 'Kumusta, Tarsier!'
i18n.t('items', { count: 3 }); // '3 items'
i18n.t('missing.key'); // 'missing.key'

formatMessage('Use {{braces}} literally', {}); // 'Use {braces} literally'
```

## Behaviour

- `locale` is an `Accessor<string>` backed by a signal; `t()` reads it, so reactive bindings update
  when `setLocale` is called.
- Lookup order: active locale catalog → `fallbackLocale` catalog → the key itself. Empty-string
  translations are preserved and do not fall back. `locales` lists the supplied catalog keys in
  their original order.
- `formatMessage` supports named `{placeholder}` values, doubled braces for literal braces,
  `{count, plural, =N {...} zero {...} one {...} two {...} other {...}}` with `#` replaced by the
  count, and `{role, select, key {...} other {...}}`. Missing parameters leave the original token
  intact.
- Values are inserted verbatim (no HTML escaping); renderers escape untrusted text for their output
  context.
- Platform-neutral: no DOM or Node types, so the same controller works during server rendering.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsierjs/reactivity`
