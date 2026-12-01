#!/usr/bin/env bash
# Publie le dossier dist/ sur la branche gh-pages (GitHub Pages).
# Usage : npm run deploy   (construit le site puis le publie)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ ! -f dist/index.html ]; then
  echo "dist/ introuvable : lance d'abord npm run build" >&2
  exit 1
fi

REMOTE="$(git remote get-url origin)"
SHA="$(git rev-parse --short HEAD)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cp -R dist/. "$TMP/"
touch "$TMP/.nojekyll"

cd "$TMP"
git init -q
git checkout -q -b gh-pages
git add -A
git -c user.name="$(git -C "$ROOT" config user.name || echo deploy)" \
    -c user.email="$(git -C "$ROOT" config user.email || echo deploy@localhost)" \
    commit -q -m "Publication du site ($SHA)"
git push -q --force "$REMOTE" gh-pages
echo "Site publié sur la branche gh-pages ($SHA)."
