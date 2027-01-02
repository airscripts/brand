/**
 * Takes the picture that other sites show beside a link, and the cover of the repository, from the real
 * page. Run it with `pnpm share` while `pnpm preview` runs, after a change of the cave, the logo, or a
 * title.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

import { site } from "../src/data/site.ts";

const PICTURES = [
  {
    file: "../public/images/share/home.png",
    title: site.title,
    lines: [`${site.slogan}.`],
    size: { width: 1200, height: 630 },
  },
  {
    file: "../../brand-assets/cover/brand-cover.png",
    title: site.name,
    lines: ["How Airscript", "looks and sounds."],
    // GitHub asks for another size.
    size: { width: 1280, height: 640 },
  },
];

/** Everything but the cave goes, and what is left fills the frame. */
const STYLE = `
  .bar, .footer, .skip, .totop, .cave .wrap, .cave button, main > :not(.cave) { display: none !important; }
  .cave { position: fixed; inset: 0; z-index: 9; height: 100vh; }

  .shared { position: fixed; z-index: 99; inset: 56px auto auto 64px; color: #ffffff; }
  .shared b, .shared span { display: block; font-family: var(--font-pixel); font-weight: 400; }
  .shared b { margin-bottom: 28px; font-size: 168px; line-height: 0.8; }
  .shared span { font-size: 48px; line-height: 1.1; }
  .shared-logo { position: fixed; z-index: 99; right: 0; bottom: 0; width: 132px; }
`;

const base = process.argv[2] ?? "http://127.0.0.1:4321";
const drawing = await readFile(
  new URL("../../brand-assets/logo/brand/svg/brand-app-icon.svg", import.meta.url),
  "base64",
);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

for (const { file, title, lines, size } of PICTURES) {
  const page = await browser.newPage({
    // The page refuses styles that are not its own.
    bypassCSP: true,
    viewport: size,
    colorScheme: "light",
    reducedMotion: "reduce",
  });

  await page.goto(base);
  await page.addStyleTag({ content: STYLE });

  await page.evaluate(
    ({ title, lines, drawing }) => {
      const words = document.createElement("div");
      const logo = new Image();

      const add = (tag: string, text: string) => {
        const line = document.createElement(tag);

        line.textContent = text;
        words.append(line);
      };

      words.className = "shared";
      add("b", title);
      lines.forEach((line) => add("span", line));
      logo.className = "shared-logo";
      logo.src = `data:image/svg+xml;base64,${drawing}`;
      document.body.append(words, logo);
      dispatchEvent(new Event("resize"));

      return logo.decode();
    },
    { title, lines, drawing },
  );

  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: fileURLToPath(new URL(file, import.meta.url)) });
  await page.close();
}

await browser.close();
