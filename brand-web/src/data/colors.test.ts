import { expect, test } from "vitest";

import { contrastOf, DAWN, PAIRS, sampleStyles } from "./colors";

test("the contrast is the one that WCAG names", () => {
  expect(contrastOf("#000000", "#ffffff")).toBe(21);
  expect(contrastOf("#ffffff", "#ffffff")).toBe(1);
  expect(contrastOf("#767676", "#ffffff")).toBeCloseTo(4.54, 2);
});

test("whatever the book shows with a text on it can be read", () => {
  const rules = [...sampleStyles.matchAll(/color:(#\w+);background:(#\w+)/g)];

  expect(rules).toHaveLength(DAWN.length + PAIRS.length * 2);

  for (const [rule, text, ground] of rules) {
    expect(contrastOf(text!, ground!), rule).toBeGreaterThanOrEqual(4.5);
  }
});
