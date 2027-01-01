# Handbook

## Set It Up

You need Node.js 24 and pnpm. `pnpm install` gets the tools, and `make precommit` runs every check.

## Change Something

| To Change | Do This |
| --- | --- |
| A value | Edit `brand-tokens/tokens.json`, then run `pnpm tokens` |
| A logo | Edit its file in `brand-assets/logo/*/svg/`, then run `pnpm pictures` |
| A rule of the look or the voice | Edit `DESIGN.md` or `COPYWRITING.md` |

`pnpm pictures` needs a browser once: `pnpm exec playwright install chromium`. Set `CHROME_PATH` to use one that
is there.

A role needs a value for the day and one for the night. A new pair of text and ground belongs into
`brand-tokens/tests/tokens.test.ts`, which measures the contrast.

## Release It

Projects name a version, so nothing changes for them until they choose the next one.

1. Put the version into `package.json` and its section into `CHANGELOG.md`, through a pull request.
2. Tag the merge: `git tag vX.Y.Z origin/main && git push origin vX.Y.Z`.
3. The workflow Release checks the commit again and publishes the notes.

A value or a file that goes away or changes its name is a breaking change. Say so in the changelog.
