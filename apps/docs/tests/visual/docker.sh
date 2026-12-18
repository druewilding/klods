#!/bin/sh
# Runs the visual tests in Linux, in Playwright's own Docker image, so they
# draw the same pixels on a Mac as on GitHub. Any arguments go on to
# `playwright test`, e.g. --update-snapshots or --grep 'default theme'.
#
# The image's version must match @playwright/test's, or its browsers won't be
# the ones Playwright expects, so it's read from there.
set -e

cd "$(dirname "$0")/../.."
version=$(node -p "require('@playwright/test/package.json').version")

# The whole repository, as npm workspaces keep node_modules at the top
exec docker run --rm --init --ipc=host \
  --volume "$PWD/../..:/klods" \
  --volume "$PWD/tests/visual/fonts.conf:/etc/fonts/local.conf:ro" \
  --workdir /klods/apps/docs \
  --env NPM_CONFIG_UPDATE_NOTIFIER=false \
  "mcr.microsoft.com/playwright:v$version-noble" \
  npx playwright test "$@"
