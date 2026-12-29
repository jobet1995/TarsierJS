---
title: Forms & validation
---

# Forms & validation

::: warning Status: placeholder (Phase 5)
`@tarsier/forms` is a typed placeholder package. Every function on this page throws
"not implemented".
:::

Tarsier.js treats forms as typed reactive state: values, per-field state, validation, and submission
all flow through signals, so field bindings can update only the DOM nodes that changed.

## Planned usage

```ts
import { createForm, email, required } from '@tarsier/forms';

// Planned usage — every function currently throws "not implemented".
const form = createForm({
  initialValues: { name: '', email: '' },
  validators: {
    name: [required()],
    email: [required(), email()],
  },
  onSubmit(values) {
    void values;
  },
});
```

## Existing exports

| Export       | Kind     | Current state        |
| ------------ | -------- | -------------------- |
| `createForm` | function | Placeholder (throws) |
| `required`   | function | Placeholder (throws) |
| `minLength`  | function | Placeholder (throws) |
| `maxLength`  | function | Placeholder (throws) |
| `pattern`    | function | Placeholder (throws) |
| `email`      | function | Placeholder (throws) |

Types: `Form`, `FormOptions`, `FormValues`, `FieldName`, `FieldState`, `Validator`,
`ValidationResult`.

## Design notes

- Values and field state are intended to be backed by `@tarsier/reactivity` signals.
- Validators may be synchronous or asynchronous and return a `ValidationResult`.
- The package has no `DOM` or Node type dependencies, so the same validation logic can run during
  server rendering.
- `onSubmit` is expected to compose with `@tarsier/data` clients, but no dependency is declared.

## TODO

- [ ] Implement `createForm` and built-in validators (Phase 5).
- [ ] Define async validation, submission status, and error-handling semantics.
- [ ] Design field-binding helpers for `@tarsier/runtime-dom` and `.trs` single-file components.
