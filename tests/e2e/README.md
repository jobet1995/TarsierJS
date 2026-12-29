# End-to-end tests

No Playwright end-to-end tests are configured yet. The seven example applications build and run
under Vite and are exercised through unit, integration, and runtime smoke checks, but a real
browser runner is not installed.

## Planned setup

- **Runner:** Playwright (not installed yet).
- **Targets:** the applications under `examples/`, built with the Tarsier.js Vite plugin and served
  with `vite preview`.
- **Coverage:** counter updates, todo CRUD, form validation, context propagation, routing,
  dashboard updates, and CMS search/content rendering.
- **CI:** a dedicated end-to-end job in `.github/workflows/test.yml` once the browser suite is
  feasible.

## TODO

- [ ] Add Playwright configuration and browser installation steps.
- [ ] Add one smoke spec per example.
- [ ] Wire the suite into CI.
