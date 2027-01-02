import { clamp, ease, mix } from "../world/math";
import type { Foot } from "../world/raptor";
import { Feet } from "./feet";
import type { Cell, Mural } from "./mural";
import { type Hold, holdAt } from "./reach";
import type { Stroke } from "./strokes";

/** How low the head is while nothing is painted. */
const RESTS = 0.52;

/** So far Pyro steps back from a finished logo, in units of the stage. */
const ADMIRES = 7;

/** How far the body comes in a second, in units, and how quickly it slows down. */
const PACE = 34;
const BRAKES = 7;

/** How far the head gets in a second between two strokes, and how long a stroke takes. */
const NODS = 2.4;
const SHORTEST = 0.16;
const WHOLE = 0.72;

/** The seconds that a finished logo stays, and those in which it sinks into the stone. */
const STAYS = 5;
const FADES = 1.4;

const NEAR = 0.15;

/** Pyro at work on one logo: up to the wall, stroke by stroke, and back to look at it. */
export class Painter {
  /** Where Pyro stands, from the middle of the slab, in units of the stage. */
  at = 0;
  feet: readonly [Foot, Foot];
  /** The color on the brush. */
  color = "#ff5c9f";
  /** From 1, just finished, to 0. */
  pride = 0;
  private low = RESTS;
  private strokes: readonly Stroke[] = [];
  private cells: readonly Cell[] = [];
  private stroke = 0;
  private part = 0;
  private painted = 0;
  private rested = 0;
  private stance: Feet;

  constructor(private readonly mural: Mural) {
    this.stance = new Feet(0);
    this.feet = this.stance.follow(0, 0);
  }

  get hold(): Hold {
    return holdAt(this.low);
  }

  get isPainting() {
    return this.stroke < this.strokes.length;
  }

  /** Whether the logo is gone again, and the wall is free for the next one. */
  get isDone() {
    return !this.isPainting && this.rested > STAYS + FADES;
  }

  /** Where Pyro looks at the whole logo from. */
  private get away() {
    return (this.strokes.at(-1)?.at ?? 0) - ADMIRES;
  }

  /** Begins with STROKES on a bare wall. Pyro walks up from where it is. */
  begin(strokes: readonly Stroke[]) {
    this.strokes = strokes;
    this.cells = strokes.flatMap(({ cells }) => cells.map(({ cell }) => cell));
    this.stroke = this.part = this.painted = this.rested = 0;
    this.mural.letFade(this.cells);
  }

  /** Puts Pyro where it will be in the end, without the walk. */
  arrive() {
    this.at = this.away;
    this.stance = new Feet(this.at);
    this.feet = this.stance.follow(this.at, 0);
  }

  /** The finished logo at once, for people who asked for less motion. */
  finish() {
    for (const cell of this.cells) this.mural.add(cell);

    this.stroke = this.strokes.length;
    this.low = RESTS;
    this.arrive();
  }

  update(seconds: number) {
    const stroke = this.strokes[this.stroke];

    if (stroke) this.paint(stroke, seconds);
    else this.rest(seconds);

    this.pride = Math.max(0, this.pride - seconds);
    this.feet = this.stance.follow(this.at, seconds);
  }

  private paint(stroke: Stroke, seconds: number) {
    // The brush only touches the wall once Pyro stands where the stroke begins.
    if (this.part === 0 && !this.goTo(stroke.at, stroke.from, seconds)) return;

    const takes = SHORTEST + Math.abs(stroke.to - stroke.from) * WHOLE;

    this.part = Math.min(1, this.part + seconds / takes);
    this.low = mix(stroke.from, stroke.to, ease(this.part));

    const down = stroke.to >= stroke.from ? 1 : -1;

    for (; this.painted < stroke.cells.length; this.painted += 1) {
      const { cell, low } = stroke.cells[this.painted]!;

      if (this.part < 1 && (low - this.low) * down > 0) break;

      this.mural.add(cell);
      this.color = cell.color;
    }

    if (this.part < 1) return;

    this.stroke += 1;
    this.part = this.painted = 0;
    if (!this.isPainting) this.pride = 1;
  }

  private rest(seconds: number) {
    this.goTo(this.away, RESTS, seconds);
    this.rested += seconds;
    this.mural.fade(1 - clamp((this.rested - STAYS) / FADES), this.cells.length);
  }

  /** Moves the body and the head, and says whether both are there. */
  private goTo(at: number, low: number, seconds: number) {
    const far = at - this.at;
    const pace = Math.min(PACE, 4 + Math.abs(far) * BRAKES) * seconds;

    this.at += clamp(far, -pace, pace);
    this.low += clamp(low - this.low, -NODS * seconds, NODS * seconds);

    return Math.abs(at - this.at) < NEAR && Math.abs(low - this.low) < 0.01;
  }
}
