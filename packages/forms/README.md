# @jobet1995/forms

> Typed reactive form state, field tracking, validation, and submission for Tarsier.js applications.

**Status:** implemented (`0.1.0`, not yet published to npm).

## Exports

| Export       | Description                                                                              |
| ------------ | ---------------------------------------------------------------------------------------- |
| `createForm` | Creates a typed reactive form controller backed by `@jobet1995/reactivity` signals       |
| `required`   | Rejects `null`, `undefined`, empty arrays, and strings that are empty or whitespace-only |
| `minLength`  | Requires a string at least `length` characters long (inclusive)                          |
| `maxLength`  | Requires a string at most `length` characters long (inclusive)                           |
| `pattern`    | Requires a string to match a `RegExp` (resets `g`/`y` state)                             |
| `email`      | Accepts email-shaped strings                                                             |

Types: `Form`, `FormOptions`, `FormValues`, `FieldName`, `FieldState`, `Validator`,
`ValidationResult`.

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

## Behaviour

- `values()` returns a reactive snapshot of all values; `field(name)` returns a reactive
  `{ value, error, touched, dirty }` snapshot for one field.
- `setValue(name, value)` updates a field; `dirty` compares the current value against the initial
  value with `Object.is`. `setTouched(name, boolean)` tracks focus/blur state.
- `validate()` validates fields in order. Within a field, validators run sequentially (awaiting
  async validators); the first failure message is stored as `error`. Results for values that
  changed during async validation are ignored, and thrown validator errors become error messages.
- `submit()` validates first and calls `onSubmit(values)` only when every field is valid.
- `reset()` restores initial values, clears errors, and resets touched state in one batch.
- Built-in validators never throw for invalid input.
- Platform-neutral (no DOM or Node types), so forms also work during server rendering.

## Scripts

Run from the repository root:

```sh
npm run build
npm run typecheck
npm test
```

## Dependencies

- `@jobet1995/reactivity`
