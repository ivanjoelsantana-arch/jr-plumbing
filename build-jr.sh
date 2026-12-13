#!/bin/zsh
# build-jr.sh: photo build for JR Plumbing (real job photos, no renders).
# Edit site.config.mjs (copy, reviews, objections) or templates/jr/*, then run this.
cd "$(dirname "$0")"
node stamp-jr.mjs || exit 1
slug=$(node -e "import('./site.config.mjs').then(m=>process.stdout.write(m.default.slug))")
echo "BUILD DONE -> dist/$slug/  (serve dist/ and open /$slug/)"
