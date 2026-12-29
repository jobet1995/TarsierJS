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

Once Phase 1 is implemented and the packages are published, applications will install the core and
browser runtime packages. Later phases add the rest of the full-stack packages:

```sh
# Planned — packages are not published yet.
npm install @tarsier/core @tarsier/runtime-dom

# Later phases (also unpublished):
# npm install @tarsier/router           (Phase 3)
# npm install @tarsier/cli              (Phase 3)
# npm install @tarsier/content          (Phase 4)
# npm install @tarsier/data             (Phase 4)
# npm install @tarsier/server-renderer  (Phase 4)
# npm install @tarsier/forms            (Phase 5)
# npm install @tarsier/i18n             (Phase 5)
# npm install @tarsier/head             (Phase 5)
# npm install @tarsier/server           (Phase 5)
# npm install @tarsier/auth @tarsier/store @tarsier/realtime @tarsier/config   (Phase 5)
# npm install @tarsier/ui @tarsier/motion @tarsier/image @tarsier/pwa          (Phase 6)
# npm install @tarsier/adapters @tarsier/language-server                       (Phase 6)
```

Import `@tarsier/adapters/node` or `@tarsier/adapters/fetch` for the two host adapters (the package
has no root entry point). See the [Capability map](/guide/capabilities) for the complete list.

## TODO

- [ ] Implement and publish the Phase 1 packages.
- [ ] Document supported bundlers and TypeScript versions.
- [ ] Add a published-package smoke test to the release workflow.
