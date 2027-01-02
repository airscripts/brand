/**
 * Takes the pictures of the other places from the sites as they are online. Run it with `pnpm scenes` after
 * one of them got another landscape.
 */
import { writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

import { SCENES } from "../src/data/book.ts";

/** In pixels of the drawing. */
const SIZE = { width: 238, height: 134 };

/** One pixel of the drawings is three of the screen at the width of the window, and a little is cut off on
 * both sides. */
const PIXEL = 3;
const CUT = 12;
const WINDOW = { width: (SIZE.width + CUT * 2) * PIXEL, height: 721 };

/** The landscape alone, as high as the picture, without the words that Pyro makes room for. */
const STYLE = `
  .words, .hero .hello, .hero > .wrap { display: none !important; }

  .hero, .strip {
    flex: none !important;
    width: 100% !important;
    height: ${SIZE.height * PIXEL}px !important;
    min-height: 0 !important;
    max-height: none !important;
    padding: 0 !important;
  }
`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

for (const { file, place } of SCENES) {
  const page = await browser.newPage({
    // The pages refuse styles that are not their own.
    bypassCSP: true,
    viewport: { ...WINDOW, width: WINDOW.width - PIXEL * 2 },
    colorScheme: "light",
    reducedMotion: "reduce",
  });

  await page.goto(`https://${place}/`);
  await page.addStyleTag({ content: STYLE });
  await page.waitForTimeout(500);

  // The page paints again for a window of another size.
  await page.setViewportSize({ width: WINDOW.width, height: WINDOW.height });
  await page.waitForTimeout(1000);

  const picture = await page.evaluate(
    ({ width, height, cut: left }) => {
      const drawing = document.querySelector<HTMLCanvasElement>("canvas.landscape, .hero canvas")!;
      const cut = document.createElement("canvas");

      Object.assign(cut, { width, height });
      cut.getContext("2d")!.drawImage(drawing, -left, 0);

      return cut.toDataURL().split(",")[1]!;
    },
    { ...SIZE, cut: CUT },
  );

  await writeFile(
    new URL(`../src/assets/scene-${file}.png`, import.meta.url),
    Buffer.from(picture, "base64"),
  );

  await page.close();
}

await browser.close();
