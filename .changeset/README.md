# Changesets

This folder is managed by [Changesets](https://github.com/changesets/changesets) and tracks
versioning and changelog intent for the public `@tarsier/*` packages.

## Adding a changeset

```sh
npm run changeset
```

Select the packages you changed, choose a semver bump type, and commit the generated Markdown
file in `.changeset/`.

## Current status

Tarsier.js is in its initial scaffolding phase. All packages are `0.0.0` placeholders and no
publishing pipeline is active yet. Release automation in `.github/workflows/release.yml` is
intentionally disabled until the Phase 1 packages are implemented.

See the [Changesets documentation](https://github.com/changesets/changesets/blob/main/docs/intro-to-using-changesets.md)
for details on how changesets are consumed.
