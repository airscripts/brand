import { expect, type Page, test } from "@playwright/test";

import { IS_OFFLINE } from "../offline/switch";

test.skip(!IS_OFFLINE, "The pages are switched to work with a connection only.");
test.use({ serviceWorkers: "allow" });

/** Opens the site once with a connection, and waits until it is saved. */
async function visit(page: Page) {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // From the next page on, the worker answers.
  await page.reload();
}

test("the book opens without a connection", async ({ page, context }) => {
  await visit(page);
  await context.setOffline(true);

  const errors: string[] = [];

  page.on("pageerror", ({ message }) => errors.push(message));
  await page.goto("/");

  await expect(page).not.toHaveTitle(/Offline/);
  await expect(page.locator("button.pyro")).toBeVisible();

  // Every picture was saved too, also those that only come into sight further down.
  for (const image of await page.locator("main img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((one: HTMLImageElement) => one.naturalWidth))
      .not.toBe(0);
  }

  expect(errors).toEqual([]);
});

test("a page that was not saved says that it needs a connection", async ({ page, context }) => {
  await visit(page);
  await context.setOffline(true);
  await page.goto("/nowhere/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText("No Signal.");
});

test("a page with a connection is always the newest one", async ({ page, context }) => {
  await visit(page);

  await context.route("http://127.0.0.1:*/", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Newer</title>" }),
  );

  await page.goto("/");

  await expect(page).toHaveTitle("Newer");
});

test("a connection that hangs does not hold back a saved page", async ({ page, context }) => {
  await visit(page);
  await context.route("http://127.0.0.1:*/", () => {});
  await page.goto("/");

  await expect(page).toHaveTitle(/The Brand Book/);
});
