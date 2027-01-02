import { expect, type Page, test } from "@playwright/test";

const SIZES = [
  { width: 320, height: 780 },
  { width: 390, height: 780 },
  { width: 1280, height: 720 },
];

// Twice the usual size of 16 pixels, as somebody sets it in the browser.
test.use({
  launchOptions: {
    args: ["--blink-settings=defaultFontSize=32,defaultFixedFontSize=32"],
    executablePath: process.env.CHROME_PATH,
  },
});

/** The words that reach over the side of the screen or of the box they are in. */
function cutOff(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const found: string[] = [];

    while (words.nextNode()) {
      const text = words.currentNode;
      const element = text.parentElement!;

      // Hidden labels are not for the eye.
      if (!text.textContent?.trim() || element.closest(".hide, noscript, dialog, [data-words]"))
        continue;

      range.selectNodeContents(text);

      const { left, right, width } = range.getBoundingClientRect();
      const box = element.closest(".book li, .dyes button, a, main, .wrap")!;
      const edge = box?.getBoundingClientRect().right ?? innerWidth;

      if (width > 0 && (left < 0 || right > Math.min(innerWidth, edge) + 1)) {
        found.push(text.textContent.trim());
      }
    }

    return found;
  });
}

for (const path of ["/", "/offline/", "/not-here/"]) {
  test(`${path} cuts no word off with text at 200 percent`, async ({ page }) => {
    await page.goto(path);

    for (const size of SIZES) {
      await page.setViewportSize(size);
      expect(await cutOff(page), `${size.width}px`).toEqual([]);

      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

      expect(over, `${size.width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test("boxes of one kind share one size at 200 percent", async ({ page }) => {
  await page.goto("/");

  for (const size of SIZES) {
    await page.setViewportSize(size);

    for (const box of [
      ".dyes button",
      ".plume",
      ".pair",
      ".font",
      ".pose",
      ".scene",
      ".saying",
      ".part",
      ".use",
    ]) {
      const sizes = await page.locator(box).evaluateAll((boxes) => [
        ...new Set(
          boxes.map((one) => {
            const { width, height } = one.getBoundingClientRect();

            return `${Math.round(width)}x${Math.round(height)}`;
          }),
        ),
      ]);

      expect(sizes, `${box} at ${size.width}px`).toHaveLength(1);
    }
  }
});

test("the words of the cave leave Pyro room at 200 percent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.waitForTimeout(200);

    const cave = (await page.locator(".cave").boundingBox())!;
    const words = (await page.locator(".cave p").boundingBox())!;
    const pyro = (await page.locator("button.pyro").boundingBox())!;

    expect(words.y + words.height, `${size.width}px`).toBeLessThanOrEqual(cave.y + cave.height);

    expect(
      pyro.x >= words.x + words.width || pyro.y >= words.y + words.height,
      `${size.width}px`,
    ).toBe(true);
  }
});
