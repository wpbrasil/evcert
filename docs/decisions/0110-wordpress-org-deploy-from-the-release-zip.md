# 0110 — WordPress.org is published by GitHub Actions, from the release zip

**Status:** Accepted (2026-12-13).

## Context

The directory approved the plugin on 2026-12-13 and serves only what is committed to its SVN. Eizport publishes there from its
release workflow with 10up's deploy action, which copies the checkout less `.distignore`. Here the zip is not the checkout:
`bin/package.sh` adds the builds and the third-party libraries without their development packages, checks the content, and Plugin
Check runs on the result ([0107](0107-plugin-check-lists-nothing-in-the-release-zip-without-any-option.md)).

## Decision

- **`wporg-deploy.yml` publishes the zip of the GitHub release**, unzipped, as the action's `BUILD_DIR`: nothing is built again.
  The latest release's zip must equal the one on the `playground` branch, and its `Version` and `Stable tag` must be the tag.
- **It is a workflow of its own**, run by hand with a version (dry run by default) or called by `release.yml` on a final tag while
  the repository variable `WPORG_DEPLOY` is `true`. So a version tagged before it existed, 0.71, is published without moving the tag.
- **`wporg-assets.yml`** updates only the readme and `.wordpress-org/` from a released tag.
- **Later:** translated banners and screenshots (from the translation repositories), a run that sends `release/X.Y` to the SVN trunk
  for translation before a release (1.0.0), and the Live Preview blueprint installing by slug instead of from the `playground` branch
  ([0031](0031-release-flow.md)).

## Consequences

- Publishing a release no longer needs an SVN client; what reaches the directory is the file the release has.
- The SVN password is a repository secret, set by the owner.
