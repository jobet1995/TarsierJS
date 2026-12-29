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

All six development phases are implemented in this workspace. Packages remain at version `0.0.0`
and are not published yet, and release automation in `.github/workflows/release.yml` is
intentionally disabled until the first release is prepared.

See the [Changesets documentation](https://github.com/changesets/changesets/blob/main/docs/intro-to-using-changesets.md)
for details on how changesets are consumed.
