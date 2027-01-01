import type { KlodsNode } from "klods-js";
import { bar, barList, list, listItem, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Bars";
export const anchor = "bars";

export const examples: KlodsNode[] = [
  example({
    title: "Bars",
    description:
      "A bar chart that's also a list. The largest value fills its bar, and the others are on the same scale. The amount is what people read, so write it how you'd like it, with a currency or a unit.",
    render: () =>
      barList({
        "aria-label": "Spending in May",
        items: [
          { label: "Groceries", value: 412, amount: "€412" },
          { label: "Eating out", value: 186, amount: "€186" },
          { label: "Crafts", value: 95, amount: "€95" },
          { label: "Transport", value: 48, amount: "€48" },
        ],
      }),
  }),

  example({
    title: "Bars — with a mark",
    description:
      "Use `mark` for a line across a bar, for what's usual, a goal or a limit, and say what it is in the `note`. A status color can show what's gone over.",
    render: () =>
      barList({
        "aria-label": "Spending compared with a usual month",
        items: [
          { label: "Groceries", value: 412, amount: "€412", note: "Usually €430", mark: 430 },
          { label: "Eating out", value: 186, amount: "€186", note: "Usually €120", mark: 120, color: "danger" },
          { label: "Crafts", value: 95, amount: "€95", note: "Usually €90", mark: 90 },
        ],
      }),
  }),

  example({
    title: "Bars — links, as shares of a total",
    description: "Set `max` to the total, and each bar shows its share of it. With an `href`, the whole row is a link.",
    render: () =>
      barList({
        "aria-label": "Visitors by country",
        max: 2000,
        items: [
          { label: "Denmark", value: 940, amount: "47%", href: "#" },
          { label: "Norway", value: 620, amount: "31%", href: "#" },
          { label: "Sweden", value: 440, amount: "22%", href: "#" },
        ],
      }),
  }),

  example({
    title: "Bars — one on its own",
    description:
      "`bar` is only the bar, for pieces of your own. Screen readers skip it, so say the amount in words beside it. For how far along something is, `progress` is better, as they read that out.",
    render: () =>
      list([
        listItem({ trail: "18 of 25 GB" }, stack({ gap: 2 }, ["Photos", bar({ value: 18, max: 25, color: 6 })])),
        listItem({ trail: "4 of 25 GB" }, stack({ gap: 2 }, ["Music", bar({ value: 4, max: 25, color: 7 })])),
      ]),
  }),
];
