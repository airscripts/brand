# Release

Projects name a version, and the book goes online with one. So a merge changes nothing for anybody until the next
tag.

## Put It Out

1. Put the version into `package.json` and its section with the date into `CHANGELOG.md`, through a pull request.
   Otherwise the release stops before anything happens.
2. Tag the merge: `git tag vX.Y.Z origin/main && git push origin vX.Y.Z`.
3. The tag is checked, built, and tested once more, and the tested files go to Cloudflare Pages.
4. The section of the changelog becomes the release on GitHub.

A value or a file that goes away or changes its name is a breaking change. Say so in the changelog.

`.github/workflows/main.yml` decides what runs for a change, and `release.yml` for a version. Each step has
a file of its own beside them:

| File | Does |
| --- | --- |
| `check.yml` | The format, lint, types, and unit tests, of the files and of the book |
| `build.yml` | Builds the book and tests what was built |
| `test.yml` | Tests the built files in a browser |
| `deploy.yml` | Puts the same files online, only for a version |

`.github/scripts/version.sh` finds the commit of a version, and refuses one that is not on `main`. `notes.sh` beside it
takes the notes of a version out of the changelog. Actions are pinned to a commit, so nobody can change them from
outside.

The last step of the deployment waits until the new files answer at the address of the project. When they do not, the
run fails and no release appears on GitHub.

## Once, For A New Host

- A Cloudflare Pages project called `brand` whose production branch is `main`.
- `brand.airscript.it` as a custom domain of that project, with a `CNAME` record to its `pages.dev` address.
- Two secrets of the repository: `CLOUDFLARE_API_TOKEN`, which may only edit Pages, and `CLOUDFLARE_ACCOUNT_ID`.

## Look After It

1. Open https://brand.airscript.it by day and by night, on a phone and on a desktop.
2. Open `/robots.txt`, `/sitemap-index.xml`, and `/llms.txt`.
3. Take a logo and a color.

## Go Back

Run the Release workflow by hand with the version before, which can be 1.1.0 at the earliest, the first one with a
book. Then fix the mistake on `main` and tag a new version.
