# Brand

[![Checks](https://img.shields.io/github/actions/workflow/status/airscripts/brand/main.yml?branch=main&label=Checks&color=5b2e91)](https://github.com/airscripts/brand/actions/workflows/main.yml?query=branch%3Amain)
[![License: MIT](https://img.shields.io/badge/Code-MIT-ffcb4f)](LICENSE)
[![License: CC BY 4.0](https://img.shields.io/badge/Artwork-CC%20BY%204.0-ff9a5c)](brand-assets/LICENSE.md)

![Brand: Pyro paints the logo of Airscript on the wall of a cave](brand-assets/cover/brand-cover.png)

How Airscript looks and sounds: the logos, the colors of dawn, the fonts, and the words. My
[site](https://www.airscript.it), my [blog](https://blog.airscript.it), and my [links](https://links.airscript.it)
are made of it. **[brand.airscript.it](https://brand.airscript.it)** shows all of it.

## Find Your Way

| Place | Holds |
| --- | --- |
| [`DESIGN.md`](DESIGN.md) | How things look and move, and why |
| [`COPYWRITING.md`](COPYWRITING.md) | How they speak |
| [`brand-assets/`](brand-assets/README.md) | Logos, portrait, cursors, and fonts |
| [`brand-tokens/`](brand-tokens/README.md) | Colors, fonts, sizes, and times as values |
| [`brand-web/`](brand-web/README.md) | The brand book, which is made of the rest |
| [`brand-handbook/`](brand-handbook/README.md) | How to change it, check it, and release it |

## Use It

Add a version to a project:

```bash
pnpm add github:airscripts/brand#v1.1.0
```

Then take what you need:

```css
@import "@airscripts/brand/fonts.css";
@import "@airscripts/brand/tokens.css";

.button {
  background: var(--action);
  color: var(--label);
}
```

```js
import { tokens } from "@airscripts/brand/tokens";
```

## License

Code and tokens are under the [MIT license](LICENSE), and the artwork under CC BY 4.0. The name, the logos, and
the portrait stay mine: show them to speak of me, and never to pose as me. [The details](brand-assets/LICENSE.md)
are short.
