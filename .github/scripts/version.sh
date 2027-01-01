#!/usr/bin/env bash
# Stops a release whose tag is not on main, or differs from the version in package.json.
set -euo pipefail

wanted="${1:?Name a version, such as v0.1.0.}"
main="${2:-origin/main}"

fail() {
  echo "$1" >&2
  exit 1
}

commit=$(git rev-parse --verify --quiet "refs/tags/$wanted^{commit}") ||
  fail "There is no tag $wanted."

git merge-base --is-ancestor "$commit" "$main" ||
  fail "Version $wanted is not on main, so nobody has reviewed it."

written=$(git show "$commit:package.json" | jq -r .version)

[[ "v$written" == "$wanted" ]] || fail "package.json says $written in version $wanted."

echo "Version $wanted is commit $commit."
