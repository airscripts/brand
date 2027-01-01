/** Makes the PNG file of every logo. Run it with `pnpm pictures` after a change of a drawing. */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

import { RECORD, recordOf } from "./record.ts";

/** How wide and high each picture is, in pixels. */
const SIZE = 1024;

const LOGOS = new URL("../logo/", import.meta.url);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });

for (const logo of readdirSync(LOGOS)) {
  const drawings = new URL(`${logo}/svg/`, LOGOS);
  const pictures = new URL(`${logo}/png/`, LOGOS);

  mkdirSync(pictures, { recursive: true });

  for (const file of readdirSync(drawings)) {
    const drawing = readFileSync(new URL(file, drawings), "base64");
    const picture = new URL(file.replace(".svg", ".png"), pictures);

    await page.setContent(
      `<style>body { margin: 0 } img { display: block; width: 100vw }</style>
       <img src="data:image/svg+xml;base64,${drawing}">`,
    );

    await page.evaluate(() => document.images[0]!.decode());
    await page.screenshot({ path: fileURLToPath(picture), omitBackground: true });
  }
}

await browser.close();
writeFileSync(RECORD, `${JSON.stringify(recordOf(), null, 2)}\n`);
