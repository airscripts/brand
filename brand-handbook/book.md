# The Book

`brand-web/` is the brand book: a folder of static files without a server or a framework in the browser. Astro
builds the page, and small TypeScript modules bring it to life.

## It Shows The Real Thing

The book reads the files and values of this repository, so it cannot tell something else than they do:

| It Shows | From |
| --- | --- |
| Colors, and how well a text can be read on them | `brand-tokens/made/` |
| Logos, in their kinds and as downloads | `brand-assets/logo/` |
| Fonts and cursors | `brand-assets/fonts/`, `brand-assets/cursors/` |

What only the book says is in `src/data/book.ts`.

## What Lies Where

| Path in `brand-web/` | Holds |
| --- | --- |
| `src/data/` | The texts, and what is read from the folders beside it |
| `src/pages/`, `src/layouts/`, `src/components/` | The page, its frame, and its parts |
| `src/styles/` | The styles |
| `src/scripts/` | What starts in the browser, one module for each part of the page |
| `src/world/` | The tools for pixel drawings, the cave, the signs, and Pyro |
| `src/hero/` | How Pyro paints a logo: the strokes, the reach of its neck, and its feet |
| `scripts/` | Tools that make files: icons, pictures, the curtain, the offline worker |
| `offline/` | What answers in the browser when there is no connection |
| `tests/`, `e2e/` | Checks of the built files, and tests in a real browser |

`src/world/` and much around it began as a copy from [the site](https://github.com/airscripts/site), so a fix in
one of them has to be carried to the other by hand.

## How It Comes To Life

- The page works as it arrives. Without scripts everything but the drawings is there.
- One clock (`scripts/clock.ts`) gives all drawings the time, at the pace of the screen. So move things by the
  seconds that have passed, and never count pictures.
- A drawing rests while nobody sees it, and stands still for whoever asks for less motion. A still one is drawn again
  when the window or the light changes.
- Pyro paints one stroke after the other. Its feet stand still while the head moves, and the brush always has the
  same length.

## Without A Connection

The book can be installed, and it works offline after one visit.

- The build (`scripts/offline.ts`) gives `offline/worker.js` the list of files to save, and a version that changes
  with any of them. `src/scripts/offline.ts` starts it three seconds after the page has loaded.
- The page comes from the network first, so a new version always wins.
- **To switch it off:** set `IS_OFFLINE` in `offline/switch.ts` to `false` and release. Every browser then forgets what
  it saved. Never just delete the worker, because browsers would keep it.

## What Must Not Get Worse

- **Accessibility:** WCAG 2.2 AA by day and by night, text at 200 percent, 320 pixels, and the keyboard alone. The
  browser tests check most of it.
- **Lighthouse:** 100 in every category, on a phone and on a desktop. CI does not measure it, so run it on the built page
  before a pull request.
- **Boxes:** what repeats has one size, whatever it holds.
- **Privacy:** own files only, no cookies, and nobody is counted. The security policy is in `astro.config.mjs`.
