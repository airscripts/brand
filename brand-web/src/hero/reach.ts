import { clamp, mix } from "../world/math";
import { body, type Pose } from "../world/raptor/body";
import type { Point } from "../world/shapes";

/** How far the brush sticks out between the lips, in units of the stage. It never changes. */
export const BRUSH = 13;

/** The lips part so far before the mouth and below it. */
export const LIPS: Point = [2.6, 1.9];

/** Where the feet stand on the stage, and its middle. */
const FEET = 62;
const MIDDLE = 52;

/** How Pyro holds itself from the highest place it paints to the lowest. TILT is that of the brush. */
const HOLDS = [
  { pitch: 0.42, look: -0.1, crouch: 0, tilt: -0.45 },
  { pitch: 0.2, look: 0, crouch: 0, tilt: -0.25 },
  { pitch: 0, look: 0, crouch: 0, tilt: -0.05 },
  { pitch: -0.25, look: 0.2, crouch: 0.1, tilt: 0.12 },
  { pitch: -0.33, look: 0.6, crouch: 0.6, tilt: 0.3 },
] as const;

const SAMPLES = 64;

export type Hold = Required<Pick<Pose, "pitch" | "look" | "crouch">> & { tilt: number };

/** How Pyro holds itself at LOW, from 0, as high as it gets, to 1, down at the floor. */
export function holdAt(low: number): Hold {
  const at = clamp(low) * (HOLDS.length - 1);
  const first = Math.min(HOLDS.length - 2, Math.floor(at));
  const [from, to] = [HOLDS[first]!, HOLDS[first + 1]!];
  const between = (name: keyof Hold) => mix(from[name], to[name], at - first);

  return {
    pitch: between("pitch"),
    look: between("look"),
    crouch: between("crouch"),
    tilt: between("tilt"),
  };
}

/** From the mouth to the tip of the brush. */
export const brushFrom = ([x, y]: Point, tilt: number): Point => [
  x + LIPS[0] + Math.cos(tilt) * BRUSH,
  y + LIPS[1] + Math.sin(tilt) * BRUSH,
];

/** Where the tip is at each height: so far before the middle of Pyro, and so high above its feet. */
const tips = Array.from({ length: SAMPLES + 1 }, (_, index): Point => {
  const { tilt, ...pose } = holdAt(index / SAMPLES);
  const [x, y] = brushFrom(body({ ...pose, stride: 0 }).mouth, tilt);

  return [x - MIDDLE, FEET - y];
});

/** How low Pyro has to go for a place so HIGH above its feet, and how far before its middle the tip
 * is then. */
export function reachTo(high: number): { low: number; ahead: number } {
  const next = clamp(
    tips.findIndex(([, height]) => height <= high),
    1,
    SAMPLES,
  );

  const index = high < tips[SAMPLES]![1] ? SAMPLES : next;
  const [above, below] = [tips[index - 1]!, tips[index]!];
  const part = clamp((above[1] - high) / (above[1] - below[1]));

  return { low: (index - 1 + part) / SAMPLES, ahead: mix(above[0], below[0], part) };
}
