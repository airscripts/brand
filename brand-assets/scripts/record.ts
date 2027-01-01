import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

const LOGOS = new URL("../logo/", import.meta.url);

/** Holds which picture was made of which drawing, so that a test needs no browser to compare them. */
export const RECORD = new URL("../pictures.json", import.meta.url);

const markOf = (path: string) =>
  createHash("sha256")
    .update(readFileSync(new URL(path, LOGOS)))
    .digest("hex")
    .slice(0, 16);

/** The marks of each drawing and its picture, as the files are now. */
export function recordOf(): Record<string, { drawing: string; picture: string }> {
  return Object.fromEntries(
    readdirSync(LOGOS)
      .sort()
      .flatMap((logo) =>
        readdirSync(new URL(`${logo}/svg/`, LOGOS))
          .sort()
          .map((file) => {
            const name = file.replace(".svg", "");

            return [
              name,
              {
                drawing: markOf(`${logo}/svg/${file}`),
                picture: markOf(`${logo}/png/${name}.png`),
              },
            ];
          }),
      ),
  );
}
