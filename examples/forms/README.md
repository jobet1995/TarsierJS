# Forms example

Demonstrates typed reactive forms with `@tarsierjs/forms`:

- `createForm` manages `name`, `email`, `topic`, and `message` fields with signals.
- Built-in validators (`required`, `minLength`, `maxLength`, `pattern`, `email`) run on blur and on
  submit; errors appear only after a field is touched.
- Compiler-emitted fine-grained bindings update the affected inputs, error messages, disabled
  submit button, and success status without re-rendering the component.
- `reset()` restores initial values and clears errors/touched state.

```sh
npm start        # Vite dev server (alias for npm run dev)
npm run build    # production build
npm run preview  # preview the build
```

Files:

- `src/app.trx` — app shell.
- `src/main.trx` — browser entry (`createApp` + `createRenderer`).
- `src/components/ContactForm.trs` — the reactive form component with scoped `@style` CSS.
- `tarsier.config.trc` — project configuration convention (CLI `.trc` loading is planned).
