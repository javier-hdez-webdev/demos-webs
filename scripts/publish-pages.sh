#!/usr/bin/env bash
set -euo pipefail

# Publica dist/ en la rama gh-pages.
# Usa GITHUB_DEMOS_TOKEN solo en una cabecera HTTP temporal; no lo escribe
# en ficheros, en .git/config ni en la URL del remoto.

root="$(git rev-parse --show-toplevel)"
cd "$root"

if [[ -z "${GITHUB_DEMOS_TOKEN:-}" ]]; then
  echo "Falta la variable de entorno GITHUB_DEMOS_TOKEN." >&2
  echo "No la escribas en el repo, en .git/config ni en la URL del remoto." >&2
  exit 1
fi

auth_header() {
  printf 'AUTHORIZATION: basic %s' "$(printf 'x-access-token:%s' "$GITHUB_DEMOS_TOKEN" | base64 -w0)"
}

git_auth() {
  git -c http.extraheader="$(auth_header)" "$@"
}

npm run build
: > dist/.nojekyll

repo_url="https://github.com/javier-hdez-webdev/demos-webs.git"
work="$(mktemp -d "${TMPDIR:-/tmp}/demos-webs-gh-pages.XXXXXX")"

cleanup() {
  if git worktree list --porcelain 2>/dev/null | grep -F "worktree $work" >/dev/null; then
    git worktree remove --force "$work" >/dev/null
  fi
  rm -rf "$work"
}
trap cleanup EXIT

if git_auth ls-remote --exit-code --heads origin gh-pages >/dev/null 2>&1; then
  git_auth fetch origin gh-pages
  git worktree add -B gh-pages "$work" origin/gh-pages
else
  git init --initial-branch=gh-pages "$work"
  git -C "$work" remote add origin "$repo_url"
fi

find "$work" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a dist/. "$work/"
: > "$work/.nojekyll"

git -C "$work" config user.name "javier-hdez-webdev"
git -C "$work" config user.email "254025243+javier-hdez-webdev@users.noreply.github.com"
git -C "$work" add -A

if git -C "$work" diff --cached --quiet; then
  echo "No hay cambios que publicar en gh-pages."
  exit 0
fi

git -C "$work" commit -m "Publica el sitio en GitHub Pages"
git_auth -C "$work" push origin gh-pages
echo "Publicado en la rama gh-pages."
