import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { contrastOf } from "../scripts/contrast.ts";
import { toCss, toScript, toTypes, withFrontMatter } from "../scripts/formats.ts";
import { tokens } from "../scripts/tokens.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("the made files hold the values of today", () => {
  const hint = "Run `pnpm tokens`.";

  assert.equal(read("../made/tokens.css"), toCss(), hint);
  assert.equal(read("../made/tokens.js"), toScript(), hint);
  assert.equal(read("../made/tokens.d.ts"), toTypes(), hint);
  assert.equal(read("../../DESIGN.md"), withFrontMatter(read("../../DESIGN.md")), hint);
});

test("day and night know the same roles", () => {
  assert.deepEqual(Object.keys(tokens.night), Object.keys(tokens.day));
});

test("every color is written in one way", () => {
  const { dawn, base, day, night } = tokens;

  for (const color of [dawn, base, day, night].flatMap((group) => Object.values(group))) {
    assert.match(color, /^#[0-9a-f]{6}$/);
  }
});

/** What stands on what, and how far apart the two have to be. */
const PAIRS = [
  ["text", "paper", 4.5],
  ["text", "panel", 4.5],
  ["text", "soft", 4.5],
  ["quiet", "paper", 4.5],
  ["quiet", "panel", 4.5],
  ["quiet", "soft", 4.5],
  ["mark", "paper", 4.5],
  ["mark", "panel", 4.5],
  ["mark", "soft", 4.5],
  ["on", "first", 4.5],
  ["on", "second", 4.5],
  ["label", "action", 4.5],
  ["line", "paper", 3],
  ["line", "panel", 3],
  ["action", "paper", 3],
] as const;

for (const [light, roles] of Object.entries({ day: tokens.day, night: tokens.night })) {
  for (const [front, ground, least] of PAIRS) {
    test(`by ${light}, ${front} can be read on ${ground}`, () => {
      const contrast = contrastOf(roles[front]!, roles[ground]!);

      assert.ok(contrast >= least, `${contrast.toFixed(2)} is less than ${least}`);
    });
  }
}
