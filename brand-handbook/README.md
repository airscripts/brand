# Handbook

| Page | Read It To |
| --- | --- |
| This one | Set the repository up, and change a file or a value |
| [The Book](book.md) | Learn how the brand book works |
| [Release](release.md) | Put a version out, and go back when something is wrong |

## Set It Up

You need Node.js 24 and pnpm. `pnpm install` gets the tools, here and in `brand-web/`, and `make precommit` runs every
check.

## Change Something

| To Change | Do This |
| --- | --- |
| A value | Edit `brand-tokens/tokens.json`, then run `pnpm tokens` |
| A logo | Edit its file in `brand-assets/logo/*/svg/`, then run `pnpm pictures` |
| A rule of the look or the voice | Edit `DESIGN.md` or `COPYWRITING.md` |

The book shows each of these by itself. After a change of the brush, run `pnpm icons` in `brand-web/` too.

`pnpm pictures` and the tests of the book need a browser once: `pnpm exec playwright install chromium`. Set `CHROME_PATH` to use one that
is there.

A role needs a value for the day and one for the night. A new pair of text and ground belongs into
`brand-tokens/tests/tokens.test.ts`, which measures the contrast.
