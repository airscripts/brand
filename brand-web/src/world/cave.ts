import { isDithered } from "./brush";
import { blend } from "./color";
import { clamp, noise } from "./math";
import { createCanvas } from "./stamp";
import type { Easel, View } from "./view";

/** The stone from the lightest, near the fire, to the darkest. */
const STONE = {
  day: ["#ee8a8c", "#d4638f", "#a8488f", "#7d2f8c", "#5a2480", "#3f1c6e"],
  night: ["#a8488f", "#7f3594", "#5a2a88", "#412078", "#2e1763", "#20104c"],
} as const;

const ROCK = { day: "#2b1650", night: "#120726" } as const;

/** What others painted here long ago, a mark for each pixel. */
const OLD = {
  claw: [
    "..#...#...#..",
    "..#...#...#..",
    "..##..#..##..",
    "...#.###.#...",
    "...#######...",
    "....#####....",
    ".....###.....",
  ],
  sun: [
    "....#....",
    ".#.....#.",
    "...###...",
    "..#...#..",
    "#.#...#.#",
    "..#...#..",
    "...###...",
    ".#.....#.",
    "....#....",
  ],
  runner: [
    "...........###",
    "..........####",
    "#........##...",
    ".##.....###...",
    "...#######....",
    ".....#####.#..",
    ".....##.##....",
    "....##...#....",
    "...#......##..",
  ],
  egg: ["..###..", ".#...#.", "#..#..#", "#.#.#.#", "#..#..#", ".#...#.", "..###.."],
} as const;

interface Slab {
  x: number;
  y: number;
  size: number;
}

/** Where the words end, to the right and below. */
interface Words {
  right: number;
  bottom: number;
}

/** How far cracks and old paint stay away from the words, in units of the stage. */
const AWAY = 3;

/** A color such as "#ee8a8c" as the one number that stands for it in the memory of a picture, where its
 * parts lie the other way around. */
const numberOf = (color: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));

  return ((255 << 24) | (blue! << 16) | (green! << 8) | red!) >>> 0;
};

/** The wall with the light of the fire on it, and a smooth slab of ink to paint on. Nothing on the wall
 * runs behind the WORDS. */
export function paintCave(
  { width, height, unit, night, narrow }: Easel,
  slab: Slab,
  ground: number,
  words: Words,
) {
  const context = createCanvas(width, height);
  const tones = STONE[night > 0.5 ? "night" : "day"];
  const rock = ROCK[night > 0.5 ? "night" : "day"];
  const edge = blend(rock, tones[4], 0.5);

  const put = (color: string, x: number, y: number, wide = 1, high = 1) => {
    context.fillStyle = color;
    context.fillRect(
      Math.round(x),
      Math.round(y),
      Math.max(1, Math.round(wide)),
      Math.max(1, Math.round(high)),
    );
  };

  const isBehindWords = (x: number, y: number) =>
    x < words.right + AWAY * unit && y < words.bottom + AWAY * unit;

  const stone = context.createImageData(width, height);
  const pixels = new Uint32Array(stone.data.buffer);
  const numbers = tones.map(numberOf);
  const reach = Math.hypot(width * (narrow ? 0.95 : 0.62), height * 0.5);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      // Bumps in the stone bend the rings of light.
      const bump =
        Math.sin(x / (9 * unit) + Math.sin(y / (7 * unit)) * 1.4) * 0.05 +
        Math.sin(y / (5 * unit) + x / (17 * unit)) * 0.035;
      const far = Math.hypot(x - slab.x, (y - slab.y) * 1.25) / reach + bump;
      const at = clamp(far * 1.05) * (tones.length - 1);
      const tone = Math.floor(at);

      const darker = isDithered(at - tone, x, y) ? 1 : 0;

      pixels[y * width + x] = numbers[Math.min(tones.length - 1, tone + darker)]!;
    }
  }

  context.putImageData(stone, 0, 0);

  // Cracks run down the wall, each with a lit edge.
  for (let crack = 0; crack < width / (34 * unit); crack += 1) {
    let x = (crack + noise(crack)) * 34 * unit;

    const from = noise(crack * 3) * height * 0.5;

    if (narrow || x < width * 0.42 || isBehindWords(x, from)) continue;

    const long = (10 + noise(crack * 7) * 24) * unit;

    for (let y = from; y < from + long; y += 1) {
      if (noise(Math.floor(y / 3) + crack * 9) > 0.6) x += noise(y + crack) > 0.5 ? 1 : -1;

      put(rock, x, y);
      if (Math.round(y) % 3) put(tones[1], x + 1, y);
    }
  }

  const paint = (name: keyof typeof OLD, x: number, y: number, size: number) => {
    if (isBehindWords(x, y)) return;

    const color = blend(tones[0], "#fff3dc", 0.35);

    OLD[name].forEach((row, down) => {
      [...row].forEach((mark, across) => {
        if (mark !== "#") return;
        // Old paint has gaps.
        if (noise(across * 13 + down * 7 + x) > 0.9) return;

        put(color, x + across * size, y + down * size, size, size);
      });
    });
  };

  const size = Math.max(1, Math.round(unit * (narrow ? 0.8 : 1)));

  if (!narrow) {
    paint("sun", width * 0.5, height * 0.14, size);
    paint("runner", width * 0.56, height * 0.27, size);
    paint("claw", slab.x - slab.size * 0.5 - 20 * size, height * 0.1, size);
    paint("egg", width * 0.455, height * 0.33, size);
  }

  // The slab: a rough edge, and light on its upper rim.
  const half = slab.size / 2;

  for (let y = -half; y < half; y += 1) {
    const rough = (side: number) =>
      Math.round(noise(Math.floor((y + half) / (3 * unit)) + side) * 2.4 * unit);
    const corner = Math.max(0, Math.abs(y) - half + 3 * unit);
    const left = slab.x - half - rough(1) + corner;
    const right = slab.x + half + rough(5) - corner;

    put("#1d1238", left, slab.y + y, right - left);
    put(edge, left - unit, slab.y + y, unit);
    put(tones[0], right, slab.y + y, unit);
  }

  put(tones[0], slab.x - half + 3 * unit, slab.y - half - unit, slab.size - 6 * unit, unit);

  // The dark rock around: the roof hangs down in points, and the floor is uneven.
  for (let x = 0; x < width; x += 1) {
    const point = 1 - Math.abs(((x / (15 * unit)) % 1) * 2 - 1);
    const own = noise(Math.floor(x / (15 * unit)) * 3 + 1);
    const roof = (1.5 + own * point ** 1.7 * 13) * unit + Math.sin(x / (21 * unit)) * 1.2 * unit;

    put(rock, x, 0, 1, Math.max(1, roof));
    if (point > 0.12) put(edge, x, roof);

    const floor = ground + Math.round(Math.sin(x / (13 * unit)) * 0.6);

    put(rock, x, floor, 1, height - floor);
    put(tones[2], x, floor);

    if (noise(x * 5) > 0.93)
      put(edge, x, floor + 2 + noise(x) * (height - floor), 2 + noise(x * 2) * 4);
  }

  return context.canvas;
}

/** Three toes in COLOR: what Pyro leaves on the wall. */
export function drawClaw({ brush }: View, x: number, y: number, size: number, color: string) {
  brush.color = color;

  OLD.claw.forEach((row, down) => {
    for (const { 0: run, index } of row.matchAll(/#+/g)) {
      brush.dot(x + (index - 6) * size, y + (down - 3) * size, run.length * size, size);
    }
  });
}
