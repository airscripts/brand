import { clamp, ease, mix } from "../world/math";
import type { Foot } from "../world/raptor";

/** Where the near foot and the far one stand before the hip. */
const STANDS = [4, -2.5] as const;

/** So far a foot may be from there before it takes a step, in units of the stage. */
const SLACK = 2.6;

/** The seconds that one step takes, and how far ahead of a moving body it lands. */
const STEP = 0.2;
const LEADS = 0.16;

const HIGH = 5;

interface Planted {
  at: number;
  from: number;
  /** From 0, leaving the ground, to 1, back on it. */
  step: number;
}

/** Feet that stay where they stand while the body moves over them, and step after it one by one. */
export class Feet {
  private readonly feet: [Planted, Planted];
  private before: number;

  constructor(body: number) {
    const plant = (stands: number): Planted => ({
      at: body + stands,
      from: body + stands,
      step: 1,
    });

    this.feet = [plant(STANDS[0]), plant(STANDS[1])];
    this.before = body;
  }

  /** Follows a body that is at BODY now, so many SECONDS later. */
  follow(body: number, seconds: number): readonly [Foot, Foot] {
    const speed = seconds > 0 ? (body - this.before) / seconds : 0;
    const wanted = STANDS.map((stands) => body + stands + speed * LEADS);

    this.before = body;

    for (const foot of this.feet) foot.step = Math.min(1, foot.step + seconds / STEP);

    if (this.feet.every(({ step }) => step === 1)) {
      const far = this.feet.map(({ at }, index) => Math.abs(wanted[index]! - at));
      const next = far[0]! > far[1]! ? 0 : 1;

      if (far[next]! > SLACK) {
        this.feet[next].from = this.feet[next].at;
        this.feet[next].step = 0;
      }
    }

    this.feet.forEach((foot, index) => {
      if (foot.step < 1) foot.at = wanted[index]!;
    });

    const place = ({ at, from, step }: Planted): Foot => {
      const lifted = Math.sin(Math.PI * clamp(step));

      return {
        ahead: mix(from, at, ease(step)) - body,
        up: lifted * HIGH,
        heel: -0.42 + lifted * 0.7,
        toe: lifted * 0.5,
      };
    };

    return [place(this.feet[0]), place(this.feet[1])];
  }
}
