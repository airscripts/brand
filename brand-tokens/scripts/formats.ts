import { tokens } from "./tokens.ts";

type Values = Record<string, string>;

const NOTE = "Made by `pnpm tokens` from brand-tokens/tokens.json. Do not edit it by hand.";

const linesOf = (values: Values, prefix = "", indent = "  ") =>
  Object.entries(values).map(([name, value]) => `${indent}--${prefix}${name}: ${value};`);

/** Custom properties: the values, and the roles by day and by night. */
export function toCss(): string {
  const { dawn, base, day, night, font, size, time } = tokens;

  return [
    `/* ${NOTE} */`,
    ":root {",
    "  color-scheme: light;",
    "",
    ...linesOf({ ...dawn, ...base }),
    "",
    ...linesOf(day),
    "",
    ...linesOf(font, "font-"),
    "",
    ...linesOf(size, "size-"),
    "",
    ...linesOf(time, "time-"),
    "}",
    "",
    ':root[data-theme="night"] {',
    "  color-scheme: dark;",
    "",
    ...linesOf(night),
    "}",
    "",
    "/* Without a choice the system decides. */",
    "@media (prefers-color-scheme: dark) {",
    "  :root:not([data-theme]) {",
    "    color-scheme: dark;",
    "",
    ...linesOf(night, "", "    "),
    "  }",
    "}",
    "",
  ].join("\n");
}

export const toScript = () =>
  `// ${NOTE}\nexport const tokens = ${JSON.stringify(tokens, null, 2)};\n`;

export function toTypes(): string {
  const groups = Object.entries(tokens).map(([group, values]) => {
    const names = Object.keys(values).map((name) => `    readonly ${name}: string;`);

    return [`  readonly ${group}: {`, ...names, "  };"].join("\n");
  });

  return [`// ${NOTE}`, "export declare const tokens: {", ...groups, "};", ""].join("\n");
}

/** The values at the top of DESIGN.md, which tools and agents read. */
export function toFrontMatter(): string {
  const { dawn, base, day, night, font, size } = tokens;
  const under = (values: Values, prefix = "") =>
    Object.entries(values).map(([name, value]) => `  ${prefix}${name}: ${JSON.stringify(value)}`);

  const faceOf = (name: string) => font[name]!.split(",")[0]!.replaceAll('"', "");

  const typeOf = (name: string, face: string, text: string) => [
    `  ${name}:`,
    `    fontFamily: ${faceOf(face)}`,
    `    fontSize: ${size[text]}`,
  ];

  return [
    "---",
    `# ${NOTE}`,
    "version: alpha",
    "name: Airscript",
    "description: A feather in the colors of dawn, a pixel dinosaur, and short words",
    "colors:",
    `  primary: ${JSON.stringify(dawn.pyro)}`,
    ...under({ ...dawn, ...base }),
    ...under(day, "day-"),
    ...under(night, "night-"),
    "typography:",
    ...typeOf("title", "pixel", "title"),
    ...typeOf("body", "text", "body"),
    ...typeOf("label", "mono", "label"),
    "rounded:",
    "  none: 0px",
    "spacing:",
    ...under({ control: size.control!, line: size.pixel! }),
    "---",
    "",
  ].join("\n");
}

const FRONT_MATTER = /^---\n[\s\S]*?\n---\n/;

/** DESIGN.md with the values of today. Its words stay as they are. */
export const withFrontMatter = (design: string) =>
  toFrontMatter() + design.replace(FRONT_MATTER, "");
