import { paintSign, type Sign } from "../world/signs";
import { currentTheme, onThemeChange } from "./theme";

/** Draws the signs inside BOX, and again when the light changes. */
export function startSigns(box: HTMLElement) {
  const signs = [...box.querySelectorAll<HTMLCanvasElement>("[data-sign]")];

  const paint = () => {
    const night = currentTheme() === "night" ? 1 : 0;

    for (const canvas of signs) paintSign(canvas, canvas.dataset.sign as Sign, night);
  };

  paint();
  onThemeChange(paint);
}
