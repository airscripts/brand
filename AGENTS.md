# AGENTS.md

## Mission And Repository Map

The brand of Airscript: how everything looks and sounds, and the files for it. Sites and other projects take a
version of it. [DESIGN.md](DESIGN.md) holds the look, and [COPYWRITING.md](COPYWRITING.md) the words.

| Path | Holds |
| --- | --- |
| `brand-assets/` | Logos, portrait, cursors, and fonts, with the license of the artwork |
| `brand-tokens/tokens.json` | The one source of colors, fonts, sizes, and times |
| `brand-tokens/scripts/` | What makes the other formats of it |
| `brand-tokens/made/` | Those formats, for pages and scripts |
| `brand-web/` | The brand book, a static page that shows all of the above |
| `brand-handbook/` | Setup, changes, [the book](brand-handbook/book.md), and release |

## Non-Negotiables

- Change a value in `brand-tokens/tokens.json` and nowhere else.
- Give every role a value by day and by night, and keep the contrast that the tests ask for.
- Keep the license of the artwork apart from that of the code, and each font beside its own license.
- Keep the book at WCAG 2.2 AA and at 100 in every category of Lighthouse, on a phone and on a desktop. Boxes of one
  kind have one size.
- Load nothing from another origin, set no cookies, and count nobody.
- Write only facts about the person that the owner gave.

## Don'ts

- Do not edit made files by hand: `brand-tokens/made/`, the values at the top of `DESIGN.md`, and the PNG files
  of the logos.
- Do not change the portrait, and do not redraw a logo unless the owner asked for it.
- Do not copy a file or a value into `brand-web/`. It reads them where they are.
- Do not weaken the security policy of the book.
- Do not add rules that hold for one project only. They belong into that project.
- Do not rename or remove a token or a file without calling it a breaking change.
- Do not merge or tag unless explicitly asked.

## Engineering Principles

- Choose the simplest complete solution. Prefer a few lines to a dependency.
- Let the made files be checked in, so that a project needs no build to use them.

## Implementation Conventions

Scripts are TypeScript in strict mode that Node.js runs as it is, with two spaces and a 100-column limit;
Prettier decides the rest. Separate logical phases with blank lines. Comment only to explain a reason.
Everything is in English, titles are in Title Case, and no text has long dashes, middle dots, or emojis.

## Testing And Validation

Run `make precommit` before a pull request leaves draft: format, types, and tests. They compare the made files with
their source, measure each pair of colors, and look for missing or foreign things in the logos. The book has tests of its
own, without a browser, of the built files, and in a browser.

## Common Change Playbooks

- **A value:** change `tokens.json`, run `pnpm tokens`, and look at the change in `DESIGN.md`.
- **A logo:** change its drawing, run `pnpm pictures`, and look at it at 32 pixels too.
- **The book:** keep rules apart from the page, pass time and chance in, and measure it with Lighthouse.
- **A change that projects or visitors notice:** update `CHANGELOG.md`.

## Free Region

## Further Context

Follow [CONTRIBUTING.md](CONTRIBUTING.md) for contributions, and see
[AGENTS.reference.md](AGENTS.reference.md) for decisions and evidence.

---

> Generated and maintained by [Agentskill](https://github.com/airscripts/agentskill).
> Do not touch this file. It is automatically managed by Agentskill.
