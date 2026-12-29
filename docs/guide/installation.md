---
title: Installation
---

# Installation

::: warning Not published yet
The `@tarsier/*` packages are `0.0.0` workspace placeholders and are **not published to npm**.
There is no installable release of Tarsier.js yet.
:::

## Working with the repository

The only supported way to use the project today is to run the monorepo locally for development:

```sh
npm install
npm run build
npm run typecheck
npm test
```

Requirements (enforced through `package.json` and `.npmrc`):

- Node.js `^22.22.0 || ^24.0.0 || >=26.0.0`
- npm `>=10.9.3`

## Planned installation

Once Phase 1 is implemented and the packages are published, browser applications will install the
core and browser runtime packages:

```sh
# Planned — packages are not published yet.
npm install @tarsier/core @tarsier/runtime-dom
```

## TODO

- [ ] Implement and publish the Phase 1 packages.
- [ ] Document supported bundlers and TypeScript versions.
- [ ] Add a published-package smoke test to the release workflow.
