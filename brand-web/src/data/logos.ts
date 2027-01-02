/** The logos of the book, in its order. The name of a file is that of its folder in `brand-assets/logo/`. */
export const LOGOS = [
  { name: "Airscript", file: "airscript", place: "www.airscript.it" },
  { name: "Links", file: "links", place: "links.airscript.it" },
  { name: "Blog", file: "blog", place: "blog.airscript.it" },
  { name: "Brand", file: "brand", place: "brand.airscript.it" },
] as const;

const marks = import.meta.glob<string>("../../../brand-assets/logo/*/svg/*-mark.svg", {
  eager: true,
  import: "default",
  query: "?url",
});

/** The address of the logo in FILE, in all its colors. */
export const markOf = (file: string) =>
  marks[`../../../brand-assets/logo/${file}/svg/${file}-mark.svg`]!;
