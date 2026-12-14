#!/bin/bash
set -euo pipefail

# Install the reviewed dependency graph. Isolate generated downloads from
# tracked public assets so build timestamps do not dirty the source tree.
node scripts/review-dependencies.mjs
npm ci --include=dev --no-audit --no-fund
P5_BUILD_DOWNLOADS="$(mktemp -d)"
export P5_BUILD_DOWNLOADS
test -d "$P5_BUILD_DOWNLOADS"
trap 'rm -rf "$P5_BUILD_DOWNLOADS"' EXIT
# Pre-publish safety net: auto-convert any stray em-dashes to hyphens so the
# verify:no-em-dash build guard (run by `npm run build`'s prebuild) never fails.
npx tsx scripts/fix-em-dash.ts
npm run build
mkdir -p .next/standalone/.next/static .next/standalone/public
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/
node scripts/package-downloads.mjs
