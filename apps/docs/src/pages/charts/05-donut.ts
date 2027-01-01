import type { KlodsNode } from "klods-js";
import { barList, chartList, chartPair, donut, stat } from "klods-js";

import { example } from "../../example.js";

export const label = "Donut";
export const anchor = "donut";

export const examples: KlodsNode[] = [
  example({
    title: "Donut",
    description:
      "One whole shared out into parts. Give `donut` and `chartList` the same items, and their colors match. What you put inside the donut goes in the middle. `chartPair` puts the list beside it, or underneath when there's no room.",
    render: () => {
      const items = [
        { label: "Groceries", value: 412, amount: "€412" },
        { label: "Eating out", value: 186, amount: "€186" },
        { label: "Crafts", value: 95, amount: "€95" },
        { label: "Transport", value: 48, amount: "€48" },
      ];
      return chartPair([donut({ items }, stat({ label: "Spent" }, "€741")), chartList({ items })]);
    },
  }),

  example({
    title: "Donut — links, and the rest",
    description:
      "With an `href`, a slice is a link, and so is its row in the list, which is where anyone using a keyboard finds it. There are seven colors, so put the smallest parts together as one, in the color `rest`.",
    render: () => {
      const items = [
        { label: "Denmark", value: 38, amount: "38%", href: "#" },
        { label: "Norway", value: 21, amount: "21%", href: "#" },
        { label: "Sweden", value: 14, amount: "14%", href: "#" },
        { label: "Finland", value: 9, amount: "9%", href: "#" },
        { label: "Iceland", value: 6, amount: "6%", href: "#" },
        { label: "Everywhere else", value: 12, amount: "12%", color: "rest" as const },
      ];
      return chartPair([donut({ items }, stat({ label: "Visitors" }, "2,140")), chartList({ items })]);
    },
  }),

  example({
    title: "Donut — beside bars",
    description:
      "A `barList` can go beside it instead. Say each color, as bars are all the same one otherwise, and set `max` to the total, so that a full bar is the whole ring.",
    render: () => {
      const items = [
        { label: "Photos", value: 18, amount: "18 GB", color: 1 as const },
        { label: "Music", value: 4, amount: "4 GB", color: 2 as const },
        { label: "Everything else", value: 3, amount: "3 GB", color: "rest" as const },
      ];
      return chartPair([donut({ items }, stat({ label: "Used" }, "25 GB")), barList({ items, max: 25 })]);
    },
  }),

  example({
    title: "Donut — on its own",
    description:
      "Without a list beside it, screen readers don't hear what's in it, so describe it with a `label`. Pointing at a slice says what it is.",
    render: () =>
      donut(
        {
          label: "12 of 15 tasks done, and 3 to go",
          items: [
            { label: "Done", value: 12, color: "success" },
            { label: "To go", value: 3, color: "rest" },
          ],
        },
        stat({ label: "Done" }, "80%")
      ),
  }),
];
