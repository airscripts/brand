/** Makes every file that holds a token. Run it with `pnpm tokens` after a change of `tokens.json`. */
import { readFileSync, writeFileSync } from "node:fs";

import { toCss, toScript, toTypes, withFrontMatter } from "./formats.ts";

const made = (name: string) => new URL(`../made/${name}`, import.meta.url);
const design = new URL("../../DESIGN.md", import.meta.url);

writeFileSync(made("tokens.css"), toCss());
writeFileSync(made("tokens.js"), toScript());
writeFileSync(made("tokens.d.ts"), toTypes());
writeFileSync(design, withFrontMatter(readFileSync(design, "utf8")));
