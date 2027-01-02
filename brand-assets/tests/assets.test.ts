import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { tokens } from "../../brand-tokens/scripts/tokens.ts";
import { RECORD, recordOf } from "../scripts/record.ts";

const ASSETS = new URL("../", import.meta.url);
const at = (path: string) => new URL(path, ASSETS);

const KINDS = [
  "app-icon",
  "avatar-black",
  "avatar-day",
  "avatar-night",
  "avatar-white",
  "favicon",
  "mark",
  "mark-black",
  "mark-white",
];

const COLORS = new Set([...Object.values(tokens.dawn), ...Object.values(tokens.base), "#000000"]);

/** Two shades that only the cursors have, for their light and their shadow. */
const CURSOR_COLORS = new Set([...COLORS, "#ffe57e", "#e04088"]);

/** Fails when DRAWING loads or runs something, or has a color that is not one of COLORS. */
function checkDrawing(drawing: string, colors: ReadonlySet<string>) {
  const foreign = /<(script|image|text|style|foreignObject|use|a)\b|\s(on\w+|style|[\w:]*href)=/i;

  assert.doesNotMatch(drawing, foreign);

  for (const [, value] of drawing.matchAll(/url\(([^)]*)\)/g)) assert.match(value!, /^#\w+$/);

  for (const [, color] of drawing.matchAll(/(?:fill|stroke|color)="([^"]*)"/g)) {
    const isPlain = color === "none" || color!.startsWith("url(#");

    assert.ok(isPlain || colors.has(color!.toLowerCase()), `${color} is not a color of the brand`);
  }
}

for (const logo of readdirSync(at("logo/"))) {
  test(`the logo ${logo} has every kind, as a drawing and as a picture`, () => {
    for (const form of ["svg", "png"]) {
      const files = readdirSync(at(`logo/${logo}/${form}/`)).sort();

      assert.deepEqual(files, KINDS.map((kind) => `${logo}-${kind}.${form}`).sort());
    }
  });

  for (const kind of KINDS) {
    test(`${logo}-${kind} is a drawing of the brand, and nothing else`, () => {
      checkDrawing(readFileSync(at(`logo/${logo}/svg/${logo}-${kind}.svg`), "utf8"), COLORS);
    });
  }
}

test("each picture was made of the drawing beside it", () => {
  const record = JSON.parse(readFileSync(RECORD, "utf8")) as unknown;

  assert.deepEqual(record, recordOf(), "Run `pnpm pictures`.");
});

test("the cursors are drawings of the brand, and nothing else", () => {
  for (const file of readdirSync(at("cursors/"))) {
    checkDrawing(readFileSync(at(`cursors/${file}`), "utf8"), CURSOR_COLORS);
  }
});

test("each font comes with its license", () => {
  for (const font of ["jersey-10", "space-grotesk", "jetbrains-mono"]) {
    assert.match(readFileSync(at(`fonts/${font}-LICENSE`), "utf8"), /SIL Open Font License/);
  }

  assert.equal(readdirSync(at("fonts/")).filter((file) => file.endsWith(".woff2")).length, 3);

  const style = readFileSync(at("fonts/fonts.css"), "utf8");
  const loaded = [...style.matchAll(/url\("\.\/([^"]+)"\)/g)].map(([, file]) => file!);

  assert.equal(loaded.length, 3);
  for (const file of loaded) assert.ok(existsSync(at(`fonts/${file}`)), file);
});

test("what people and sites may do stands beside the artwork", () => {
  assert.ok(existsSync(at("LICENSE.md")));
});
