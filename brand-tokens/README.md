# Brand Tokens

Colors, fonts, sizes, and times, from one source: [`tokens.json`](tokens.json), built like the format of the
[Design Tokens Community Group](https://www.designtokens.org/), with each color as a short hex value. `pnpm tokens` makes everything else of it:

| File | For |
| --- | --- |
| `made/tokens.css` | Pages: custom properties, with the roles by day and by night |
| `made/tokens.js`, `made/tokens.d.ts` | Scripts |
| The values at the top of [DESIGN.md](../DESIGN.md) | Tools and agents |

`data-theme="night"` or `"day"` on the root of a page chooses the light. Without it the system decides.

Never change a made file by hand: a test compares them with the source.
