# @tarsier/forms

> Typed form state, field tracking, validation, and submission for Tarsier.js applications.

**Status:** scaffolding only (Phase 5 priority). Every runtime export is a typed placeholder that
throws a "not implemented" error.

## Responsibility

- `form/` — `createForm` and typed form/field state interfaces
- `validation/` — `Validator` / `ValidationResult` types and built-in validator factories
  (`required`, `minLength`, `maxLength`, `pattern`, `email`)

```ts
import { email, required } from '@tarsier/forms';
import { createForm } from '@tarsier/forms';

// Planned usage — every function currently throws "not implemented".
const form = createForm({
  initialValues: { name: '', email: '' },
  validators: {
    name: [required()],
    email: [required(), email()],
  },
  onSubmit(values) {
    // Send the validated values through @tarsier/data.
    void values;
  },
});
```

## Existing behaviour

| Export       | Kind     | Current state        |
| ------------ | -------- | -------------------- |
| `createForm` | function | Placeholder (throws) |
| `required`   | function | Placeholder (throws) |
| `minLength`  | function | Placeholder (throws) |
| `maxLength`  | function | Placeholder (throws) |
| `pattern`    | function | Placeholder (throws) |
| `email`      | function | Placeholder (throws) |

`Form`, `FormOptions`, `FormValues`, `FieldName`, `FieldState`, `Validator`, and `ValidationResult`
types are exported from the package root.

## Design notes

- Form state is intended to be backed by `@tarsier/reactivity` signals, so field bindings update
  only the affected DOM nodes.
- Validation supports synchronous and asynchronous validators; async validation and submission
  state will be specified during implementation.
- The package is platform-neutral (no `DOM` or Node types) so forms can also be validated during
  server rendering.

## Scripts

Run these from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@tarsier/reactivity`
