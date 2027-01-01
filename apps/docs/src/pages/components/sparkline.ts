import type { KlodsNode } from "klods-js";
import { cluster, list, listItem, sparkline } from "klods-js";

import { example } from "../../example.js";

export const label = "Sparkline";
export const anchor = "sparkline";

export const examples: KlodsNode[] = [
  example({
    title: "Sparkline",
    description:
      "A tiny line that shows which way something is going, beside an amount. Screen readers skip it, unless you describe it with a `label`. Use `belowZero` for another color below 0. For one that says its amounts, use `lineChart`.",
    render: () =>
      list([
        listItem({ trail: cluster([sparkline({ values: [3, 4, 4, 6, 5, 8, 9] }), "940"]) }, "Visitors"),
        listItem({ trail: cluster([sparkline({ values: [9, 8, 8, 6, 7, 5, 4], color: 2 }), "410"]) }, "Downloads"),
        listItem(
          { trail: cluster([sparkline({ values: [5, 3, 1, -2, -3, 2, 4], belowZero: "danger" }), "€380"]) },
          "Money left"
        ),
      ]),
  }),
];
