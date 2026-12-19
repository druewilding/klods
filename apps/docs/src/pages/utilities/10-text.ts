import type { KlodsNode } from "klods-js";
import { box, grid, p, span } from "klods-js";

import { example } from "../../example.js";

export const label = "Text";
export const anchor = "text-nowrap";

const story =
  "Cast on 40 stitches with the green yarn. Knit every row until the scarf is as long as you like, then cast off loosely and weave in the ends. Add tassels if you have yarn left over.";

export const examples: KlodsNode[] = [
  example({
    title: "Text — nowrap",
    description:
      "klods-nowrap keeps text on one line, for things that shouldn't break in the middle, like ch-2 or 10 kg.",
    render: () =>
      grid({ gap: 3 }, [
        box({ style: "inline-size: 9rem" }, p("Turn, and work into the next ch-2 space")),
        box(
          { style: "inline-size: 9rem" },
          p(["Turn, and work into the next ", span({ class: "klods-nowrap" }, "ch-2"), " space"])
        ),
      ]),
  }),

  example({
    title: "Text — line clamp",
    description: "klods-line-clamp-1, -2 and -3 cut text off after that many lines, with an ellipsis.",
    render: () =>
      grid({ cols: 3, gap: 3 }, [
        box(p({ class: "klods-line-clamp-1" }, story)),
        box(p({ class: "klods-line-clamp-2" }, story)),
        box(p({ class: "klods-line-clamp-3" }, story)),
      ]),
  }),
];
