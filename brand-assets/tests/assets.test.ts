import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

import { tokens } from "../../brand-tokens/scripts/tokens.ts";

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

for (const logo of readdirSync(at("logo/"))) {
  test(`the logo ${logo} has every kind, as a drawing and as a picture`, () => {
    for (const form of ["svg", "png"]) {
      const files = readdirSync(at(`logo/${logo}/${form}/`)).sort();

      assert.deepEqual(files, KINDS.map((kind) => `${logo}-${kind}.${form}`).sort());
    }
  });

  for (const kind of KINDS) {
    test(`${logo}-${kind} is a drawing of the brand, and nothing else`, () => {
      const drawing = readFileSync(at(`logo/${logo}/svg/${logo}-${kind}.svg`), "utf8");

      assert.doesNotMatch(drawing, /<script|<image|<text|\son\w+=|(?<!xmlns=")https?:/);

      for (const [color] of drawing.matchAll(/#[0-9a-f]{3,8}\b/gi)) {
        assert.ok(COLORS.has(color.toLowerCase()), `${color} is not a color of the brand`);
      }
    });
  }
}

test("each font comes with its license", () => {
  for (const font of ["jersey-10", "space-grotesk", "martian-mono"]) {
    assert.match(readFileSync(at(`fonts/${font}-LICENSE`), "utf8"), /SIL Open Font License/);
  }

  assert.equal(readdirSync(at("fonts/")).filter((file) => file.endsWith(".woff2")).length, 3);
});

test("what people and sites may do stands beside the artwork", () => {
  assert.ok(existsSync(at("LICENSE.md")));
});
