#!/bin/bash
# Sube main y deja en la web (rama gh-pages) el mismo juego que está en dist/. Usar después del commit.
set -euo pipefail
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*' GIT_TERMINAL_PROMPT=0
J=dist/party-con-los-pibes.html
[ "$(git branch --show-current)" = main ] || { echo "Hay que estar en main"; exit 1; }
git diff --quiet HEAD -- "$J" || { echo "$J tiene cambios sin commit"; exit 1; }
timeout 100 git push origin main
git fetch -q origin gh-pages; P=$(git rev-parse --verify FETCH_HEAD)
IX=$(git ls-tree HEAD "$J" | awk '{print $3}'); NJ=$(git hash-object -w --stdin </dev/null)
[ -n "$IX" ] && [ -n "$NJ" ]
if [ "$(git ls-tree "$P" index.html | awk '{print $3}')" = "$IX" ]; then echo "La web ya tenía este juego"; exit 0; fi
T=$(printf '100644 blob %s\t.nojekyll\n100644 blob %s\tindex.html\n' "$NJ" "$IX" | git mktree)
C=$(git log -1 --format=%B | git commit-tree "$T" -p "$P")
[ -n "$C" ] || { echo "No se armó el commit de la web"; exit 1; }
timeout 100 git push origin "$C:refs/heads/gh-pages"
echo "Web actualizada: en un minuto se ve en https://ttequilasunryze.github.io/party-con-los-pibes/"
