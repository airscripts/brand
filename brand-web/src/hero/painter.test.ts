import { expect, it } from "vitest";

import { body } from "../world/raptor/body";
import type { Cell, Mural } from "./mural";
import { Painter } from "./painter";
import { brushFrom } from "./reach";
import { planStrokes } from "./strokes";

const FRAME = 1 / 60;
const SCALE = 1.4;
const HIGH = 50;
const SIZE = 58;

/** A full square, the hardest logo of all: its corners are the farthest places. */
const square: Cell[] = Array.from({ length: SIZE * SIZE }, (_, index) => ({
  x: (index % SIZE) - SIZE / 2,
  y: Math.floor(index / SIZE) - SIZE / 2,
  color: "#ffffff",
}));

function paintSquare() {
  const painted: Cell[] = [];

  const mural = { add: (cell: Cell) => painted.push(cell), letFade() {}, fade() {} };

  const painter = new Painter(mural as unknown as Mural);

  painter.begin(planStrokes(square, SCALE, HIGH));
  painter.arrive();

  return { painter, painted };
}

/** Where the tip of the brush is, from the middle of the slab, in the pixels of a logo. */
function tipOf({ at, hold }: Painter) {
  const { tilt, ...pose } = hold;
  const [x, y] = brushFrom(body({ ...pose, stride: 0 }).mouth, tilt);

  return { x: (at + x - 52) * SCALE, y: (HIGH - (62 - y)) * SCALE };
}

it("paints every pixel, and only where its brush is", () => {
  const { painter, painted } = paintSquare();
  let farthest = 0;
  let before = tipOf(painter);

  for (let time = 0; time < 30 && painter.isPainting; time += FRAME) {
    const done = painted.length;

    painter.update(FRAME);

    const tip = tipOf(painter);

    for (const { x, y } of painted.slice(done)) {
      const [top, bottom] = [Math.min(before.y, tip.y), Math.max(before.y, tip.y)];

      farthest = Math.max(farthest, Math.abs(x - tip.x), top - y, y - bottom);
    }

    before = tip;
  }

  expect(new Set(painted).size).toBe(square.length);
  expect(farthest).toBeLessThan(5);
});

it("keeps its feet on the ground under the body, and never lifts both", () => {
  const { painter } = paintSquare();

  for (let time = 0; time < 30 && painter.isPainting; time += FRAME) {
    painter.update(FRAME);

    const [near, far] = painter.feet;

    expect(Math.abs(near.ahead)).toBeLessThan(16);
    expect(Math.abs(far.ahead)).toBeLessThan(16);
    expect(Math.min(near.up, far.up)).toBeCloseTo(0);
  }
});
