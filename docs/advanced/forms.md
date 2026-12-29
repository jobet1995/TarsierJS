---
title: Forms & validation
---

# Forms & validation

`@jobet1995/forms` treats forms as typed reactive state: values, per-field state, validation, and
submission flow through signals, so field bindings can update only the DOM nodes that changed.

## Usage

```ts
import { createForm, email, minLength, required } from '@jobet1995/forms';

interface ContactForm {
  name: string;
  email: string;
  message: string;
}

const form = createForm<ContactForm>({
  initialValues: { name: '', email: '', message: '' },
  validators: {
    name: [required('Name is required.'), minLength(2, 'Use at least 2 characters.')],
    email: [required('Email is required.'), email('Enter a valid email address.')],
    message: [required(), minLength(10)],
  },
  async onSubmit(values) {
    await saveContact(values);
  },
});
```

In a component, read field state through reactive expressions and update it from events:

```tsx
<input
  value={form.field('email').value}
  onInput={(event) => form.setValue('email', (event.target as HTMLInputElement).value)}
  onBlur={() => form.setTouched('email', true)}
/>
<p>{form.field('email').touched ? (form.field('email').error ?? '') : ''}</p>
<form onSubmit={(event) => { event.preventDefault(); void form.submit(); }}>
  <button type="submit">Send</button>
</form>
```

The compiler wraps those dynamic attribute and child expressions in fine-grained bindings, so
validation errors and touched state update the affected DOM nodes without re-rendering the
component.

## Exports

| Export       | Description                                                                               |
| ------------ | ----------------------------------------------------------------------------------------- |
| `createForm` | Creates a typed reactive form controller from `FormOptions`                               |
| `required`   | Rejects `null`, `undefined`, empty arrays, and strings that are empty or whitespace-only  |
| `minLength`  | Requires a string at least `length` characters long (inclusive bound)                     |
| `maxLength`  | Requires a string at most `length` characters long (inclusive bound)                      |
| `pattern`    | Requires a string to match a `RegExp` (resets `g`/`y` lastIndex for deterministic checks) |
| `email`      | Accepts email-shaped strings                                                              |

Types: `Form`, `FormOptions`, `FormValues`, `FieldName`, `FieldState`, `Validator`,
`ValidationResult`.

## Behaviour

- `values()` returns a reactive snapshot of all values; `field(name)` returns a reactive
  `{ value, error, touched, dirty }` snapshot for one field.
- `setValue(name, value)` updates the field; `dirty` compares the current value against the initial
  value with `Object.is`. `setTouched(name, boolean)` tracks focus/blur state.
- `validate()` validates fields in order. Within a field, validators run sequentially in declaration
  order (awaiting async validators); the **first** failure message is stored as `error`. Validation
  results for stale values/asynchronous runs are ignored. A thrown validator error becomes the
  field error message, and remaining validators still run.
- `submit()` validates first and calls `onSubmit(values)` with the current values only when every
  field is valid.
- `reset()` restores initial values, clears errors, and resets touched state in a single batch.
- Validators return a structured `ValidationResult` (`{ valid: true }` or
  `{ valid: false, message }`); built-in validators never throw for invalid input.
- The package has no DOM or Node dependencies, so it also works during server rendering. `onSubmit`
  can compose with `@jobet1995/data` clients or server handlers.

## See also

- [Forms API](/api/forms)
- [REST & GraphQL data](/advanced/data)
- [Forms example](https://github.com/jobet1995/tarsierjs/tree/master/examples/forms)
