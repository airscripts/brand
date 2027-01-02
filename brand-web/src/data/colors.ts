import { tokens } from "../../../brand-tokens/made/tokens";

const { dawn, day, night } = tokens;

/** Above this contrast white text is easier to read on a color than ink. */
const READABLE = 4.5;

/** The palette called Dawn, from the tip of the feather to the night. */
export const DAWN = Object.entries(dawn).map(([id, value]) => ({
  id,
  name: id === "pyro" ? "Pyro Pink" : id[0]!.toUpperCase() + id.slice(1),
  value,
}));

/** Text on its ground, by day and by night. */
export const PAIRS = [
  { id: "text", name: "Text", day: [day.text, day.paper], night: [night.text, night.paper] },
  { id: "first", name: "First Band", day: [day.on, day.first], night: [night.on, night.first] },
  {
    id: "second",
    name: "Second Band",
    day: [day.on, day.second],
    night: [night.on, night.second],
  },
  { id: "mark", name: "Mark", day: [day.mark, day.paper], night: [night.mark, night.paper] },
] as const;

const lightOf = (color: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) => {
    const part = Number.parseInt(color.slice(at, at + 2), 16) / 255;

    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });

  return red! * 0.2126 + green! * 0.7152 + blue! * 0.0722;
};

/** How far two colors stand apart, as WCAG measures it: from 1 to 21. */
export function contrastOf(one: string, other: string) {
  const [dark, bright] = [lightOf(one), lightOf(other)].sort((a, b) => a - b);

  return (bright! + 0.05) / (dark! + 0.05);
}

const rule = (name: string, text: string, ground: string) =>
  `[data-sample="${name}"]{color:${text};background:${ground}}`;

/** The styles of the samples. They show both lights at once, so no role can stand for them. */
export const sampleStyles = [
  ...DAWN.map(({ id, value }) =>
    rule(id, contrastOf("#ffffff", value) >= READABLE ? "#ffffff" : dawn.ink, value),
  ),

  ...PAIRS.flatMap(({ id, ...pair }) =>
    (["day", "night"] as const).map((light) => rule(`${id}-${light}`, ...pair[light])),
  ),
].join("");
