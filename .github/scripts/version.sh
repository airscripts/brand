#!/usr/bin/env bash
# Prints the commit of a version that may go online: the one that is named, or else the newest.
set -euo pipefail

wanted="${1:-}"
main="${2:-origin/main}"

fail() {
  echo "$1" >&2
  exit 1
}

newest_version() {
  # Reads the whole list, because leaving a pipe early would count as a failure.
  git tag --merged "$main" --sort=-version:refname |
    awk '/^v[0-9]+\.[0-9]+\.[0-9]+$/ && !found { print; found = 1 }'
}

if [[ -z "$wanted" ]]; then
  wanted=$(newest_version)

  [[ -n "$wanted" ]] || fail "There is no version on main yet."
fi

# A tag whose run is started again must not take the place of what came after it.
if [[ "${GITHUB_REF_TYPE:-}" == tag ]]; then
  newest=$(newest_version)

  [[ -z "$newest" || "$newest" == "$wanted" ]] ||
    fail "$newest is there already. To go back, run this workflow by hand and name $wanted."
fi

[[ "$wanted" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "\"$wanted\" is not a version, such as v1.0.0."

commit=$(git rev-parse --verify --quiet "refs/tags/$wanted^{commit}") ||
  fail "There is no tag $wanted."

git merge-base --is-ancestor "$commit" "$main" ||
  fail "Version $wanted is not on main, so nobody has reviewed it."

git cat-file -e "$commit:brand-web/package.json" 2> /dev/null ||
  fail "Version $wanted has no book that could go online."

files=$(git show "$commit:package.json" | jq -r .version) ||
  fail "Version $wanted cannot be built this way."

[[ "v$files" == "$wanted" ]] ||
  fail "package.json says $files in version $wanted."

echo "Version $wanted is commit $commit." >&2
echo "commit=$commit"
