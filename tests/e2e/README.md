# End-to-end tests

No end-to-end tests exist yet. Tarsier.js has no runnable runtime, compiler, or CLI, so there is
nothing meaningful to exercise in a browser.

## Planned setup

- **Runner:** Playwright (not installed yet; add it only when examples can boot).
- **Targets:** the applications under `examples/`, built with the Tarsier.js Vite plugin and served
  with `vite preview`.
- **Coverage:** counter updates, todo CRUD, form validation, context propagation, routing, and
  dashboard interactions.
- **CI:** a dedicated end-to-end job in `.github/workflows/test.yml` once a real browser run is
  feasible.

## TODO

- [ ] Add Playwright configuration and browser installation steps.
- [ ] Build examples through `@tarsier/compiler`'s Vite plugin (Phase 2).
- [ ] Add one smoke spec per example.
- [ ] Wire the suite into CI.
