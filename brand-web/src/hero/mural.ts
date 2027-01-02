import { noise } from "../world/math";
import { createCanvas } from "../world/stamp";

/** One pixel of a logo, seen from its middle. */
export interface Cell {
  x: number;
  y: number;
  color: string;
}

/** Each pixel of a logo is read as so many by so many, so that an edge falls to one side or the other. */
const FINE = 4;

/** The logo at ADDRESS as SIZE by SIZE pixels. */
export async function readLogo(address: string, size: number): Promise<Cell[]> {
  const image = new Image();

  image.src = address;
  await image.decode();

  const wide = size * FINE;
  const context = createCanvas(wide, wide);

  context.drawImage(image, 0, 0, wide, wide);

  const { data } = context.getImageData(0, 0, wide, wide);
  const cells: Cell[] = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const covered: number[] = [];

      for (let sub = 0; sub < FINE * FINE; sub += 1) {
        const at = ((y * FINE + Math.floor(sub / FINE)) * wide + x * FINE + (sub % FINE)) * 4;

        if (data[at + 3]! > 127) covered.push(at);
      }

      if (covered.length < (FINE * FINE) / 2) continue;

      const at = covered[covered.length >> 1]!;

      cells.push({
        x: x - size / 2,
        y: y - size / 2,
        color: `rgb(${data[at]} ${data[at + 1]} ${data[at + 2]})`,
      });
    }
  }

  return withoutCracks(cells);
}

/** A gap of a single pixel, as the quill of a feather leaves one, would look like a crack in the paint. */
function withoutCracks(cells: Cell[]): Cell[] {
  const painted = new Map(cells.map((cell) => [`${cell.x} ${cell.y}`, cell]));

  const fillings = cells
    .filter(({ x, y }) => !painted.has(`${x + 1} ${y}`) && painted.has(`${x + 2} ${y}`))
    .map((cell) => ({ ...cell, x: cell.x + 1 }));

  return [...cells, ...fillings];
}

/** What is painted on the slab so far. */
export class Mural {
  private readonly canvas = createCanvas(1, 1);
  private fading: Cell[] = [];

  /** A bare slab of SIZE by SIZE pixels. */
  clear(size: number) {
    this.canvas.canvas.width = size;
    this.canvas.canvas.height = size;
  }

  add({ x, y, color }: Cell) {
    const half = this.canvas.canvas.width / 2;

    this.canvas.fillStyle = color;
    this.canvas.fillRect(x + half, y + half, 1, 1);
  }

  /** From now on CELLS sink into the stone, here and there. */
  letFade(cells: readonly Cell[]) {
    this.fading = cells
      .map((cell) => ({ cell, turn: noise(cell.x * 7 + cell.y * 131) }))
      .sort((one, other) => one.turn - other.turn)
      .map(({ cell }) => cell);
  }

  /** Lets go of some more, until only PART is left, from 1 to 0. */
  fade(part: number, all: number) {
    const half = this.canvas.canvas.width / 2;

    while (this.fading.length > part * all) {
      const { x, y } = this.fading.pop()!;

      this.canvas.clearRect(x + half, y + half, 1, 1);
    }
  }

  draw(context: CanvasRenderingContext2D, x: number, y: number) {
    const { canvas } = this.canvas;

    context.drawImage(canvas, Math.round(x - canvas.width / 2), Math.round(y - canvas.height / 2));
  }
}
