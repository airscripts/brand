/** How light a color is, from 0, black, to 1, white. */
function lightOf(color: string): number {
  const [red, green, blue] = [1, 3, 5].map((at) => {
    const part = Number.parseInt(color.slice(at, at + 2), 16) / 255;

    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });

  return red! * 0.2126 + green! * 0.7152 + blue! * 0.0722;
}

/** How far two colors stand apart, as WCAG measures it: from 1 to 21. */
export function contrastOf(one: string, other: string): number {
  const [dark, bright] = [lightOf(one), lightOf(other)].sort((a, b) => a - b);

  return (bright! + 0.05) / (dark! + 0.05);
}
