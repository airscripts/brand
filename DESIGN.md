---
# Made by `pnpm tokens` from brand-tokens/tokens.json. Do not edit it by hand.
version: alpha
name: Airscript
description: A feather in the colors of dawn, a pixel dinosaur, and short words
colors:
  primary: "#ff5c9f"
  sun: "#ffd447"
  amber: "#ffb52e"
  ember: "#ff9a5c"
  coral: "#ff7f8a"
  pyro: "#ff5c9f"
  plum: "#c0439f"
  violet: "#7d4cc4"
  ink: "#1d1238"
  white: "#ffffff"
  blossom: "#ff85b7"
  deepest: "#120726"
  day-paper: "#ffffff"
  day-text: "#1d1238"
  day-quiet: "#5d4a80"
  day-panel: "#ffffff"
  day-soft: "#fff1f6"
  day-line: "#1d1238"
  day-mark: "#b3135c"
  day-first: "#ff85b7"
  day-second: "#ffd447"
  day-on: "#1d1238"
  day-action: "#1d1238"
  day-label: "#ffffff"
  day-lift: "#ff5c9f"
  night-paper: "#1d1238"
  night-text: "#ffffff"
  night-quiet: "#c9b8e8"
  night-panel: "#120726"
  night-soft: "#2a1a50"
  night-line: "#ff85b7"
  night-mark: "#ff85b7"
  night-first: "#341576"
  night-second: "#3d1c80"
  night-on: "#ffffff"
  night-action: "#ffd447"
  night-label: "#1d1238"
  night-lift: "#ff5c9f"
typography:
  title:
    fontFamily: Jersey 10
    fontSize: 1.5rem
  body:
    fontFamily: Space Grotesk
    fontSize: 1.125rem
  label:
    fontFamily: JetBrains Mono
    fontSize: 1rem
rounded:
  none: 0px
spacing:
  control: "2.75rem"
  line: "3px"
---
# Design

How everything by Airscript looks and moves, and why. The values above come from
[brand-tokens/](brand-tokens/README.md). Each project adds only what is its own.

## Overview

A person says hello, and a dinosaur helps. What one sees is colorful and playful, and stays
professional: the words are short, the boxes line up, and nothing moves that gets in the way.

- **Simple.** Little text in front of the eyes, and what is there has a use. When in doubt, leave it out.
- **One size.** Boxes and sections that repeat are equally large, whatever they hold.
- **Everybody.** WCAG 2.2 AA, every screen from 320 pixels up, and text at 200 percent.
- **Light.** It works on a slow phone with a slow connection, and collects nothing.

## Logo

**The Plume** is one upright feather in the colors of dawn, from yellow at the tip to violet at the foot, with
cuts in its rim as a real feather has them. Airscript itself is its A. Every other place has a thing that says what
one finds there, made of the same feather:

| Logo | Stands For |
| --- | --- |
| The A | Airscript, the person and the site |
| The chain | Links |
| The book | The blog |
| The brush | The brand |

- Leave free space around it, a quarter of its height at least.
- On a picture it stands on a tile of ink, never on the sky.
- Where only one color is possible, use the black or the white one, and never another color.
- Do not turn it, stretch it, or add an outline or a shadow.
- At 32 pixels and less use the favicon, which has fewer cuts.
- A new one is a thing, not a letter, and keeps the feather: the same seven bands, the same cuts, and no seams.

[brand-assets/](brand-assets/README.md) lists every file.

## Colors

The palette is called **Dawn**. Its eight colors run from the sun to the night, and the logo carries the first
seven of them.

Pages never use these directly. They use roles, and the night only changes what a role means:

| Role | For |
| --- | --- |
| `paper`, `panel`, `soft` | The grounds of a page, a box, and a quiet box |
| `text`, `quiet`, `mark` | What one reads first, second, and what stands out |
| `line` | Frames and lines |
| `first`, `second`, with `on` for their text | The two bands of color |
| `action`, `label`, `lift` | A button, its text, and its hard shadow |

Text stands out from its ground by 4.5 at least, and a frame by 3. The tests measure the pairs that carry something to read. Color never
says something alone.

## Typography

- **Jersey 10** for titles only, and from 1.5 rem up, because its pixels blur when they are small.
- **Space Grotesk** for everything one reads.
- **JetBrains Mono** for labels, buttons, dates, and code. In code, its joined signs are off, because two hyphens
  drawn as one dash cannot be read as what to type.

The fonts come from the same server as the page, so no other one hears of a visitor.

## Layout

- One column of 77.5 rem at most, and less for a text that one reads from top to bottom.
- The room above, below, and between things is even. A button never sticks to the text before it.
- A control is 44 pixels high at least.
- Below 320 pixels a page keeps its width and scrolls.

## Shapes And Depth

- Corners are square. Lines and frames are 3 pixels wide.
- A shadow is hard, falls 5 pixels to the right and down, and goes when the button gives way.

## Pixel Art

Drawings are made in code, so they are sharp on every screen and weigh little:

- **One grid.** All parts of a picture share the size of a pixel. Nothing is scaled or turned afterwards.
- **Clean bands.** Shades meet in a clear line or in a checkerboard. No single pixels are left over.
- **One light.** It comes from the sun or the moon, and moves with them.
- **An outline** in ink around characters, and none around the landscape.
- **No frame.** A picture is part of the page, without a white box around it or a caption below.

**Pyro** is a pyroraptor: pink, with yellow and violet feathers, and a dark band over the eyes. Pyro greets,
runs, and helps, and never says something that the text does not. Each place shows another corner of the same
land, never a copy: the volcano on the site, the long-neck on Links, the lake on the blog, and the cave in the
brand book.

## Motion

- Motion shows a change or gives life, and never blocks a click.
- Things move at the pace of the screen, from 30 pictures a second on a slow phone to 240 on a fast screen.
- What a finger touches goes down two pixels, in place of the colored box that browsers lay over it.
- A mouse has an arrow and a hand in the colors of dawn. A field keeps the cursor of the system.
- Whoever asks for less motion gets still pictures, and answers at once.

## Do's And Don'ts

- **Do** use the files and the tokens of this repository, and change them here first.
- **Do** give day and night the same care.
- **Don't** add a color, a font, or a size for one place only.
- **Don't** explain a picture with a text beside it.
- **Don't** show a message in the middle of what somebody does.
