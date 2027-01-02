import { drawRaptor, type Pose } from "../world/raptor";
import { isCalm, startClock } from "./clock";
import { currentTheme, onThemeChange } from "./theme";

const SCALE = 0.95;

/** The tail is longer than the head, so the middle of Pyro stands a little to the right. */
const AHEAD = 13;

const POSES: Record<string, (time: number) => Partial<Pose>> = {
  Stands: (time) => ({
    look: Math.sin(time * 0.9) * 0.5,
    sway: time * 1.5,
    blink: time % 3.7 < 0.13,
  }),
  Runs: (time) => ({ stride: 1, phase: time * 9 }),
  Roars: (time) => ({ jaw: 0.6 + Math.sin(time * 9) * 0.3, pitch: 0.14, look: -0.3 }),
  Ducks: (time) => ({ crouch: 0.85, look: 0.7, sway: time * 3 }),
  Flaps: (time) => ({ flap: 0.55 + Math.sin(time * 16) * 0.45 }),
  Sleeps: (time) => ({ crouch: 1, blink: true, look: 0.9, sway: time * 0.6 }),
};

/** Pyro in each of its poses. A picture comes with the first look at it, and rests while nobody sees it. */
export function startPoses() {
  const seen = new Set<Element>();
  const stills = new Map<Element, () => void>();
  const canvases = [...document.querySelectorAll<HTMLCanvasElement>("canvas[data-pose]")];

  const watcher = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) seen.add(target);
        else seen.delete(target);

        if (isIntersecting && isCalm()) stills.get(target)?.();
      }
    },
    // A little before it comes into sight, so that nobody sees an empty box.
    { rootMargin: "200px" },
  );

  for (const canvas of canvases) {
    const context = canvas.getContext("2d");
    const pose = POSES[canvas.dataset.pose ?? ""];

    if (!context || !pose) continue;

    watcher.observe(canvas);

    const again = startClock(({ time }) => {
      if (!seen.has(canvas)) return;

      context.clearRect(0, 0, canvas.width, canvas.height);

      drawRaptor(
        context,
        canvas.width / 2 + AHEAD,
        canvas.height - 6,
        SCALE,
        { phase: 0, stride: 0, ...pose(time) },
        { night: currentTheme() === "night" ? 1 : 0 },
      );
    });

    stills.set(canvas, again);
  }

  onThemeChange(() => {
    if (isCalm()) stills.forEach((again) => again());
  });
}
