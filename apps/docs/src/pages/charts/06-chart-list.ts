import type { KlodsNode } from "klods-js";
import { chartList } from "klods-js";

import { example } from "../../example.js";

export const label = "Chart list";
export const anchor = "chart-list";

export const examples: KlodsNode[] = [
  example({
    title: "Chart list",
    description:
      "What's in a chart, in words, with a spot of its color beside each one. It takes the same items as `donut`, and a `note` for a quieter second line. The colors go in order, unless you say which.",
    render: () =>
      chartList({
        "aria-label": "Yarn by kind",
        items: [
          { label: "Merino", value: 14, amount: "14 balls", note: "Mostly blue" },
          { label: "Cotton", value: 9, amount: "9 balls" },
          { label: "Scraps", value: 5, amount: "5 bags", color: "rest" },
        ],
      }),
  }),
];
