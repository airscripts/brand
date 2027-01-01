import { readFileSync } from "node:fs";

interface Token {
  $value: string | string[] | { value: number; unit: string };
  $description?: string;
}

type Group = Record<string, Token | string>;

const SOURCE = new URL("../tokens.json", import.meta.url);

const source = JSON.parse(readFileSync(SOURCE, "utf8")) as Record<string, Group>;

/** The tokens of a group, without what the group says about itself. */
function tokensOf(group: string): [name: string, token: Token][] {
  const entries = Object.entries(source[group] ?? {});

  return entries.filter((entry): entry is [string, Token] => !entry[0].startsWith("$"));
}

/** Follows a value such as {dawn.ink} to the color that it names. */
function colorOf(value: Token["$value"]): string {
  if (typeof value !== "string") throw new Error(`${JSON.stringify(value)} is not a color.`);

  const named = /^\{(\w+)\.(\w+)\}$/.exec(value);

  if (!named) return value;

  const token = tokensOf(named[1]!).find(([name]) => name === named[2]);

  if (!token) throw new Error(`${value} names no token.`);

  return colorOf(token[1].$value);
}

const colorsOf = (group: string) =>
  Object.fromEntries(tokensOf(group).map(([name, { $value }]) => [name, colorOf($value)]));

/** A size or a time, as CSS writes it. */
const measuresOf = (group: string) =>
  Object.fromEntries(
    tokensOf(group).map(([name, { $value }]) => {
      const { value, unit } = $value as { value: number; unit: string };

      return [name, `${value}${unit}`];
    }),
  );

const GENERIC = /^(system-ui|ui-monospace|monospace|sans-serif)$/;

const fonts = Object.fromEntries(
  tokensOf("font").map(([name, { $value }]) => [
    name,
    ($value as string[]).map((face) => (GENERIC.test(face) ? face : `"${face}"`)).join(", "),
  ]),
);

/** Every value of the brand, with all names followed to their colors. */
export const tokens = {
  dawn: colorsOf("dawn"),
  base: colorsOf("base"),
  day: colorsOf("day"),
  night: colorsOf("night"),
  font: fonts,
  size: measuresOf("size"),
  time: measuresOf("time"),
};
