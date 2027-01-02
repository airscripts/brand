# Brand Web

The brand book at https://brand.airscript.it, built with Astro as static files. It shows what the folders beside it
hold, and keeps no copy of them. The [handbook](../brand-handbook/book.md) explains how it works.

```bash
pnpm install
pnpm dev
```

| Command | What It Does |
| --- | --- |
| `pnpm dev` | Serves the book and follows your changes |
| `pnpm build` | Builds it into `dist/` |
| `pnpm preview` | Serves what was built |
| `pnpm verify` | Runs every check: format, lint, types, all tests, and the build |
| `pnpm icons` | Makes every icon from the logo of the brand |
| `pnpm share` | Takes the picture beside shared links and the cover of the repository, while `pnpm preview` runs |
| `pnpm screens` | Takes the pictures of the dialog that installs the book, in the same way |
| `pnpm scenes` | Takes the pictures of the other places from the sites as they are online |
| `pnpm curtain` | Draws the pixels that fall between two pages |
