---
title: Forms API
---

# `@jobet1995/forms` API

Typed reactive form state, validation, and submission.

## Exports

| Export       | Kind     | Description                                                               |
| ------------ | -------- | ------------------------------------------------------------------------- |
| `createForm` | function | Creates a typed form controller backed by `@jobet1995/reactivity` signals |
| `required`   | function | Validator rejecting `null`, `undefined`, empty arrays, and blank strings  |
| `minLength`  | function | Validator requiring a string of at least `length` characters (inclusive)  |
| `maxLength`  | function | Validator requiring a string of at most `length` characters (inclusive)   |
| `pattern`    | function | Validator requiring a string to match a `RegExp`                          |
| `email`      | function | Validator accepting email-shaped strings                                  |

## Types

- `Form<TValues>` — `values()`, `field(name)`, `setValue(name, value)`,
  `setTouched(name, touched)`, `validate()`, `submit()`, `reset()`.
- `FormOptions<TValues>` — `initialValues`, optional per-field `validators`, optional `onSubmit`.
- `FieldState<TValue>` — `{ value, error, touched, dirty }`.
- `FieldName<TValues>`, `FormValues`.
- `Validator<TValue>` — `(value: TValue) => ValidationResult | Promise<ValidationResult>`.
- `ValidationResult` — `{ valid: boolean; message?: string }`.

## Semantics

- `field(name)` and `values()` read signals, so effects and compiler-generated bindings track them.
  `dirty` uses `Object.is(value, initialValue)`; `error` holds the first failing validator message
  (or `null`).
- `validate()` runs fields in declaration order and each field's validators sequentially, awaiting
  async validators. First error wins; thrown validator errors become error messages. Results for a
  value that changed during async validation are discarded.
- `submit()` validates and calls `onSubmit(values)` only when valid.
- `reset()` restores initial values and clears errors/touched state in a batch.
- Built-in validators never throw for invalid input; `pattern` resets `g`/`y` regex state before and
  after matching.

## See also

- [Forms & validation guide](/advanced/forms)
