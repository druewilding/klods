import type { KlodsNode } from "klods-js";
import { box, grid, list, listItem, numeric, p, span, stack } from "klods-js";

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

  example({
    title: "Text — numbers",
    description:
      "`numeric` keeps a number on one line, with digits that are all as wide as each other, so they line up. The playful theme's font has no digits like that, so they only nearly do there. In plain HTML, it's the class klods-numeric.",
    render: () =>
      list([
        listItem({ trail: numeric("€1,111.10") }, "Loom"),
        listItem({ trail: numeric("€888.80") }, "Spinning wheel"),
        listItem({ trail: numeric({ variant: "success" }, "+€40.00") }, "Sold a scarf"),
      ]),
  }),

  example({
    title: "Text — status colors",
    description:
      "klods-text-success, -warning, -danger and -info are readable in every theme. The words should say it too, as not everyone can tell the colors apart.",
    render: () =>
      stack({ gap: 2 }, [
        span({ class: "klods-text-success" }, "Paid on time"),
        span({ class: "klods-text-warning" }, "Due tomorrow"),
        span({ class: "klods-text-danger" }, "Two days late"),
        span({ class: "klods-text-info" }, "Sent this morning"),
      ]),
  }),
];
