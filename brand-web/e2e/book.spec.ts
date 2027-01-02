import { expect, type Page, test } from "@playwright/test";

import { PARTS } from "../src/data/book";

/** The pixels of the cave, as one text. */
const caveOf = (page: Page) =>
  page.locator(".cave canvas").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

test("Pyro paints, and the picture stands still for whoever asked for less motion", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("button.pyro")).toBeVisible();

  const first = await caveOf(page);

  await expect.poll(() => caveOf(page)).not.toBe(first);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("button.pyro")).toBeVisible();

  // The logo is read from a file, and comes a little after the cave.
  let before = "";

  await expect
    .poll(async () => {
      const last = before;

      before = await caveOf(page);

      return before === last;
    })
    .toBe(true);

  await page.waitForTimeout(500);
  expect(await caveOf(page)).toBe(before);
});

test("still pictures come into sight, and follow the light", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");

  const pose = page.locator("canvas[data-pose]").last();
  const picture = () => pose.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const empty = await picture();

  await pose.scrollIntoViewIfNeeded();
  await expect.poll(picture).not.toBe(empty);

  const day = { pose: await picture(), cave: await caveOf(page) };

  await page.getByRole("button", { name: "Switch To Night" }).click();
  await expect.poll(picture).not.toBe(day.pose);

  // It changes with the first look at it.
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => caveOf(page)).not.toBe(day.cave);
});

/** The picture of the cave once it stands still. */
async function stillCave(page: Page) {
  await expect(page.locator("button.pyro")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(700);

  return caveOf(page);
}

test("fonts that arrive late move Pyro, the slab, and the logo together", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 900, height: 800 });

  await page.route("**/*.woff2", async (route) => {
    await new Promise((done) => setTimeout(done, 1200));
    await route.continue();
  });

  await page.goto("/");

  const late = await stillCave(page);

  await page.unroute("**/*.woff2");
  await page.reload();

  // Compared as a whole, the message would be two pictures long.
  expect(late === (await stillCave(page))).toBe(true);
});

test("the cave rests while nobody sees it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("button.pyro")).toBeVisible();
  await page.locator("#voice").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);

  const resting = await caveOf(page);

  await page.waitForTimeout(500);
  expect(resting === (await caveOf(page))).toBe(true);

  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(async () => (await caveOf(page)) === resting).toBe(false);
});

test("a logo that does not load is left out", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/airscript-mark*", (route) => route.abort());
  await page.goto("/");

  const empty = await stillCave(page);

  await expect.poll(async () => (await caveOf(page)) === empty, { timeout: 8000 }).toBe(false);
});

test("no crack runs behind the words", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");

  for (const width of [660, 700, 800, 900, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(200);

    const dark = await page.locator(".cave canvas").evaluate((canvas: HTMLCanvasElement) => {
      const frame = canvas.getBoundingClientRect();
      const cell = frame.width / canvas.width;
      const range = document.createRange();

      range.selectNodeContents(document.querySelector(".cave p")!);

      const box = range.getBoundingClientRect();

      const { data } = canvas
        .getContext("2d")!
        .getImageData(
          Math.floor((box.left - frame.left) / cell),
          Math.floor((box.top - frame.top) / cell),
          Math.ceil(box.width / cell),
          Math.ceil(box.height / cell),
        );

      // The color of the rock, which is darker than every stone.
      return Array.from({ length: data.length / 4 }, (_, at) => data[at * 4]!).filter(
        (red) => red === 0x2b,
      ).length;
    });

    expect(dark, `${width}px`).toBe(0);
  }
});

test("a browser that refuses to copy gets the value marked", async ({ page }) => {
  const errors: string[] = [];

  page.on("pageerror", ({ message }) => errors.push(message));
  await page.goto("/");

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Not allowed")) },
    });
  });

  await page.getByRole("button", { name: /^Coral/ }).click();
  await expect.poll(() => page.evaluate(() => String(getSelection()))).toContain("#ff7f8a");
  expect(errors).toEqual([]);
});

test("Pyro never stands on the words", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  for (const width of [320, 390, 640, 800, 1024, 1280, 1920, 2560]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(150);

    const pyro = (await page.locator("button.pyro").boundingBox())!;
    const words = (await page.locator(".cave p").boundingBox())!;
    const beside = pyro.x >= words.x + words.width;
    const below = pyro.y >= words.y + words.height;

    expect(beside || below, `${width}px`).toBe(true);
  }
});

test("a color is copied, and says so for a moment", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  const coral = page.getByRole("button", { name: /^Coral/ });

  await coral.click();
  await expect(coral).toContainText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("#ff7f8a");

  await expect(coral).toContainText("#ff7f8a");
});

test("every font shows the words that somebody writes", async ({ page }) => {
  await page.goto("/");

  const field = page.getByLabel("Try Your Own Words");
  const samples = page.locator("[data-words]");

  await field.fill("Life finds a way");
  await expect(samples).toHaveText(Array(3).fill("Life finds a way"));

  await field.fill("");
  await expect(samples).toHaveText(Array(3).fill("Hey there!"));
});

test("each logo can be taken as a file with its name", async ({ page }) => {
  await page.goto("/");

  for (const name of ["airscript", "links", "blog", "brand"]) {
    const waiting = page.waitForEvent("download");

    await page.locator(`a[download="${name}-mark.svg"]`).click();
    expect((await waiting).suggestedFilename()).toBe(`${name}-mark.svg`);
  }
});

test("the bar leads to each part of the book", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  for (const { name, id } of PARTS) {
    await page.locator(".ways").getByRole("link", { name }).click();
    await expect(page.locator(`#${id} h2`), name).toBeInViewport();
  }
});

test("on a small screen the same ways are in a menu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/");

  const burger = page.getByRole("button", { name: "Menu", exact: true });
  const menu = page.getByRole("dialog", { name: "Menu" });

  await expect(page.locator(".ways")).toBeHidden();

  await burger.press("Enter");
  await expect(menu.getByRole("link")).toHaveText(PARTS.map(({ name }) => name));

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(burger).toBeFocused();

  await burger.click();
  await menu.getByRole("link", { name: "Voice" }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator("#voice h2")).toBeInViewport();
});

test("everything is there without scripts", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });

  await page.goto("/");

  for (const part of await page.locator(".book > section").all()) {
    await expect(part).toBeVisible();
    await expect(part).toHaveCSS("opacity", "1");
  }

  await expect(page.locator(".ways").getByRole("link", { name: "Logo" })).toBeVisible();
  // Nobody would draw in them.
  await expect(page.locator(".poses")).toBeHidden();
  await page.close();
});

test("the way back to the top leads there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#voice");

  const up = page.getByRole("link", { name: "Back To Top" });

  await expect(up).toBeVisible();
  await up.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(up).toBeHidden();
});
