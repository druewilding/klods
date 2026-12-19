import type { KlodsNode } from "klods-js";
import { eyebrow, h2, h3, p, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Eyebrow";
export const anchor = "eyebrow";

export const examples: KlodsNode[] = [
  example({
    title: "Eyebrow",
    description: 'A small, bold, uppercase label above a title. Add `variant: "accent"` to make it stand out.',
    render: () =>
      stack({ gap: 5 }, [
        stack({ gap: 1 }, [eyebrow("Chapter 2"), h3({ style: "margin: 0;" }, "Casting on")]),
        stack({ gap: 1 }, [eyebrow({ variant: "accent" }, "New"), h3({ style: "margin: 0;" }, "Small buttons")]),
      ]),
  }),
  example({
    title: "Eyebrow as a heading",
    description: "`eyebrow` is a `<p>`. For a heading inside a section of a page, put the class on a heading instead.",
    render: () =>
      stack({ gap: 2 }, [
        h2({ class: "klods-eyebrow" }, "Techniques"),
        p({ style: "margin: 0;" }, "Knit, purl, and a cable every sixth row."),
      ]),
  }),
];
