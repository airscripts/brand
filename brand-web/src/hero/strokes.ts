import type { Cell } from "./mural";
import { reachTo } from "./reach";

/** How wide the brush paints, in units of the stage. */
const WIDE = 4;

/** One movement of the head, up or down, while the feet stand still. */
export interface Stroke {
  /** Where Pyro stands, from the middle of the slab, in units of the stage. */
  at: number;
  /** From here to there, as in holdAt(). */
  from: number;
  to: number;
  /** What it leaves, in the order in which the brush gets there. */
  cells: { cell: Cell; low: number }[];
}

/** The strokes for CELLS, with SCALE cells for each unit, when the middle of the slab is so HIGH above
 * the feet. Each follows the curve that the head makes by itself. Pyro begins at the far side and backs
 * away, so it never stands before what it has painted. */
export function planStrokes(cells: readonly Cell[], scale: number, high: number): Stroke[] {
  const reached = cells.map((cell) => {
    const { low, ahead } = reachTo(high - cell.y / scale);

    return { cell, low, at: cell.x / scale - ahead };
  });

  const farthest = Math.max(...reached.map(({ at }) => at));
  const bands: (typeof reached)[] = [];

  for (const one of reached) (bands[Math.floor((farthest - one.at) / WIDE)] ??= []).push(one);

  return bands.filter(Boolean).map((band, index) => {
    const down = index % 2 === 0;

    band.sort((one, other) => (down ? one.low - other.low : other.low - one.low));

    return {
      at: farthest - (bands.indexOf(band) + 0.5) * WIDE,
      from: band[0]!.low,
      to: band.at(-1)!.low,
      cells: band,
    };
  });
}
