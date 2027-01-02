export const FONTS = [
  { name: "Jersey 10", role: "Titles", from: "24 px and up", style: "pixel" },
  { name: "Space Grotesk", role: "Everything You Read", from: "16 px and up", style: "text" },
  { name: "JetBrains Mono", role: "Labels And Code", from: "12 px and up", style: "mono" },
] as const;

export const POSES = ["Stands", "Runs", "Roars", "Ducks", "Flaps", "Sleeps"] as const;

/** The name of a file is that of its picture, which `pnpm scenes` takes at the address. */
export const SCENES = [
  { name: "The Volcano", place: "www.airscript.it", file: "site" },
  { name: "The Long-Neck", place: "links.airscript.it", file: "links" },
  { name: "The Lake", place: "blog.airscript.it", file: "blog" },
] as const;

export const VOICE = [
  { write: "I build tools that help a team ship.", not: "We deliver innovative solutions." },
  { write: "No cookies. Nobody is counted.", not: "We value your privacy." },
  { write: "Nothing found. Try fewer words.", not: "Oops! Something went wrong." },
  { write: "Play Pyro Run", not: "Click here" },
] as const;

export const USES = [
  { name: "Code And Tokens", text: "MIT. Take them, change them, ship them." },
  { name: "Artwork", text: "CC BY 4.0. Name Airscript, and link here." },
  {
    name: "Name And Logos",
    text: "Show them to speak of Airscript, never to pose as Airscript.",
  },
] as const;

/** The parts that the bar leads to, with the sign that each has in the menu of a small screen. */
export const PARTS = [
  { name: "Logo", id: "logo", sign: "feather" },
  { name: "Type", id: "type", sign: "tablet" },
  { name: "Pyro", id: "pyro", sign: "egg" },
  { name: "Places", id: "scenes", sign: "compass" },
  { name: "Voice", id: "voice", sign: "talk" },
  { name: "Parts", id: "parts", sign: "gears" },
] as const;
