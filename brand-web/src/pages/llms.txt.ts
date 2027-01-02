import type { APIRoute } from "astro";

import { FONTS, USES, VOICE } from "../data/book";
import { DAWN } from "../data/colors";
import { LOGOS, markOf } from "../data/logos";
import { site } from "../data/site";

const list = (lines: readonly string[]) => lines.map((line) => `- ${line}`).join("\n");

/** The book in plain words, for assistants that are asked about it or work with it. */
export const GET: APIRoute = ({ site: home }) => {
  const parts = [
    `# ${site.title} ${site.name}`,
    `> ${site.description}`,
    "## Files",
    list([
      `[Repository](${site.source}): Every file, with the rules in DESIGN.md and COPYWRITING.md.`,
      ...LOGOS.map(({ name, file, place }) => {
        return `[Logo of ${name}](${new URL(markOf(file), home).href}): For ${place}.`;
      }),
    ]),
    "## Colors",
    list(DAWN.map(({ name, value }) => `${name}: ${value}`)),
    "## Type",
    list(FONTS.map(({ name, role, from }) => `${name}: ${role}, ${from}`)),
    "## Voice",
    list(VOICE.map(({ write, not }) => `Write "${write}", and not "${not}"`)),
    "## License",
    list(USES.map(({ name, text }) => `${name}: ${text}`)),
  ];

  return new Response(`${parts.join("\n\n")}\n`);
};
