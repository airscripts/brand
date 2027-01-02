import { LOGOS, markOf } from "../data/logos";
import { type Cell, Mural, readLogo } from "../hero/mural";
import { Painter } from "../hero/painter";
import { BRUSH, LIPS } from "../hero/reach";
import { planStrokes } from "../hero/strokes";
import { drawClaw, paintCave } from "../world/cave";
import { clamp } from "../world/math";
import { drawRaptor } from "../world/raptor";
import type { Point } from "../world/shapes";
import { View } from "../world/view";
import { type Frame, isCalm, startClock } from "./clock";
import { currentTheme, onThemeChange } from "./theme";

const TILE = 16;

/** How high the middle of the slab is above the feet, and how wide the slab is, in units of the stage. */
const HIGH = 50;
const SLAB = 44;

/** How much of the slab a logo fills. */
const FILLS = 0.94;

/** The seconds that Pyro is glad when somebody touches it. */
const GLAD = 1;

/** How long to wait, in milliseconds, before Pyro takes the next logo in place of one that did not load. */
const AGAIN = 3000;

/** How far the tail reaches from the middle of the slab, in units of the stage, and the room behind it. */
const REACHES = 175;
/** How high its tail stands, in the same units. */
const STANDS = 50;
const MARGIN = 8;

interface Print {
  x: number;
  y: number;
  color: string;
}

/** Pyro paints the logos on the wall of a cave, one after the other, and nobody can hurry it. A touch
 * makes it glad, and a color that somebody takes leaves a print of its claw. */
export function startCave() {
  const hero = document.querySelector<HTMLElement>(".cave")!;
  const canvas = hero.querySelector("canvas")!;
  const button = hero.querySelector<HTMLButtonElement>(".pyro")!;
  const words = hero.querySelector("p")!;
  const view = new View(canvas, 1);
  const mural = new Mural();
  const painter = new Painter(mural);
  const prints: Print[] = [];

  let wall: HTMLCanvasElement | undefined;
  let place: ReturnType<typeof placeNow> | undefined;
  let isMeasured = false;
  let isSeen = true;
  let chosen = 0;
  let cells: readonly Cell[] | undefined;
  let glad = 0;

  /** Where the words end in the drawing, which is before the end of their boxes. */
  const wordsNow = () => {
    const { left, top } = hero.getBoundingClientRect();

    const ends = [hero.querySelector("h1")!, words].map((line) => {
      const range = document.createRange();

      range.selectNodeContents(line);

      return range.getBoundingClientRect();
    });

    return {
      right: (Math.max(...ends.map(({ right }) => right)) - left) / view.cell,
      bottom: (Math.max(...ends.map(({ bottom }) => bottom)) - top) / view.cell,
    };
  };

  const resize = () => {
    const cell = innerWidth > 1800 ? 4 : innerWidth < 640 ? 2 : 3;
    const width = Math.ceil(hero.clientWidth / cell);
    const height = Math.ceil(hero.clientHeight / cell);

    if (width === view.width && height === view.height && cell === view.cell) return false;

    const unit = clamp(height / 150, 1, 2.6);

    view.resize({ cell, width, height, unit, ground: height - Math.round(11 * unit) });

    return true;
  };

  /** On a wide screen the words stand beside Pyro, and its tail ends before them or stays below them. */
  const scaleNow = () => {
    if (view.narrow) return Math.min((view.height * 0.34) / 66, (view.width * 0.7) / 104);

    const { right, bottom } = words.getBoundingClientRect();
    const top = hero.getBoundingClientRect().top;
    const beside = (view.width * 0.87 - right / view.cell - MARGIN) / REACHES;
    const below = (view.ground - (bottom - top) / view.cell - MARGIN) / STANDS;

    return Math.min((view.height * 0.56) / 66, (view.width * 0.34) / 104, Math.max(beside, below));
  };

  /** Where everything stands beside the words, as they are now. */
  const placeNow = () => {
    const scale = scaleNow();

    return {
      scale,
      words: wordsNow(),
      slab: {
        x: Math.round(view.width * (view.narrow ? 0.8 : 0.87)),
        y: Math.round(view.ground - HIGH * scale),
        size: Math.round(SLAB * scale),
      },
    };
  };

  /** Reads the logo with the number INDEX, and lets Pyro begin once it is there. */
  const begin = async (index: number, arrives = false) => {
    const { slab, scale } = place!;
    const size = Math.round(slab.size * FILLS);

    chosen = index;
    cells = undefined;

    // Meanwhile the window may have another size, and then another call reads it again.
    const isLate = () => chosen !== index || place!.slab !== slab;

    try {
      const read = await readLogo(markOf(LOGOS[index]!.file), size);

      if (isLate()) return;

      cells = read;
    } catch {
      setTimeout(() => {
        if (!isLate()) void begin((index + 1) % LOGOS.length, true);
      }, AGAIN);

      return;
    }

    mural.clear(size);
    painter.begin(planStrokes(cells, scale, HIGH));
    if (arrives) painter.arrive();
    showStill();
  };

  const draw = ({ time, step, still }: Frame) => {
    if (!isSeen) return;

    const night = currentTheme() === "night" ? 1 : 0;
    let hasMoved = false;

    if (resize() || !isMeasured || !place) {
      const next = placeNow();

      isMeasured = true;
      hasMoved = JSON.stringify(next) !== JSON.stringify(place);
      if (hasMoved) place = next;
    }

    const { scale, slab, words: free } = place!;
    const { context } = view;

    if (hasMoved || night !== view.night || !wall) {
      view.night = night;
      wall = paintCave(view, slab, view.ground, free);
    }

    if (hasMoved) void begin(chosen, true);

    glad = Math.max(0, glad - step);

    if (cells && still) painter.finish();
    else if (cells && painter.isDone) void begin((chosen + 1) % LOGOS.length);
    // Nobody paints well while it flaps.
    else if (cells) painter.update(glad > 0 && painter.isPainting ? 0 : step);

    context.drawImage(wall, 0, 0);

    for (const print of prints) {
      drawClaw(view, print.x, print.y, Math.max(1, Math.round(view.unit)), print.color);
    }

    mural.draw(context, slab.x, slab.y);

    const { tilt, ...hold } = painter.hold;
    const x = slab.x + painter.at * scale;
    const joy = Math.max(Math.sin(Math.PI * clamp(glad / GLAD)), Math.sin(Math.PI * painter.pride));

    const mouth = drawRaptor(
      context,
      x,
      view.ground + 1,
      scale,
      {
        ...hold,
        stride: 0,
        feet: painter.feet,
        jaw: 0.12,
        flap: joy * (0.5 + Math.sin(time * 20) * 0.4),
        blink: time % 3.9 < 0.13,
        sway: time * 1.5,
      },
      { night },
    );

    drawBrush(mouth, tilt, scale);

    const wide = 92 * scale;
    const tall = 58 * scale;

    button.hidden = false;
    button.style.left = `${Math.max(0, x - 46 * scale) * view.cell}px`;
    button.style.top = `${(view.ground - tall) * view.cell}px`;
    button.style.width = `${wide * view.cell}px`;
    button.style.height = `${tall * view.cell}px`;
  };

  /** The teeth hold the end of the brush, and it points where the head does. It is always as long. */
  const drawBrush = ([mouthX, mouthY]: Point, tilt: number, scale: number) => {
    const { brush } = view;
    const lips = { x: mouthX + LIPS[0] * scale, y: mouthY + LIPS[1] * scale };
    const length = BRUSH * scale;
    const thick = Math.max(2, Math.round(1.3 * scale));
    const hair = Math.max(3, Math.round(2.3 * scale));

    const line = (from: number, to: number, high: number, paint: string, lift = 0) => {
      brush.color = paint;

      for (let at = from; at < to; at += 0.5) {
        const x = Math.round(lips.x + Math.cos(tilt) * at);
        const y = Math.round(lips.y + Math.sin(tilt) * at - high / 2 + lift);

        brush.dot(x, y, 1, high);
      }
    };

    // Behind the lips it lies between the jaws.
    const held = -6 * scale;
    const ferrule = length - 6.5 * scale;
    const bristles = length - 4.6 * scale;
    const point = length - 1.6 * scale;

    line(0, ferrule, thick + 2, "#3a1230");
    line(ferrule, bristles, thick + 3, "#3a1230");
    line(bristles, length - 1, hair + 2, "#3a1230");

    line(held, ferrule, thick, "#a9614f");
    line(0, ferrule, 1, "#e0936b", -thick / 2 + 0.5);
    line(ferrule, bristles, thick + 1, "#ffd447");
    line(bristles, point, hair, painter.color);
    line(point, length, Math.max(1, hair - 2), painter.color);
  };

  const again = startClock(draw);

  /** While things move, the next frame shows what has changed anyway. */
  function showStill() {
    if (isCalm()) again();
  }

  onThemeChange(showStill);

  /** The words may have another size from now on, as when their font arrives. */
  const measure = () => {
    isMeasured = false;
    showStill();
  };

  const sizes = new ResizeObserver(measure);

  for (const line of [hero.querySelector("h1")!, words]) sizes.observe(line);
  void document.fonts.ready.then(measure);

  new IntersectionObserver(([entry]) => {
    isSeen = entry!.isIntersecting;
    if (isSeen) showStill();
  }).observe(hero);

  button.addEventListener("click", () => {
    glad = GLAD;
  });

  document.addEventListener("dye", ({ detail: color }: CustomEvent<string>) => {
    const { slab } = place!;
    const size = TILE * view.unit;
    const at = prints.length;
    const left = view.narrow ? 0.1 : 0.5;
    const room = slab.x - slab.size * 0.6 - view.width * left;

    prints.push({
      x: Math.round(view.width * left + ((at * 2.4 * size) % room)),
      y: Math.round(slab.y - slab.size * (0.35 + ((at * 0.37) % 0.5))),
      color,
    });

    if (prints.length > 12) prints.shift();
    showStill();
  });
}
