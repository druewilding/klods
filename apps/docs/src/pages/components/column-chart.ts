import type { KlodsNode } from "klods-js";
import { columnChart } from "klods-js";

import { example } from "../../example.js";

export const label = "Column chart";
export const anchor = "column-chart";

export const examples: KlodsNode[] = [
  example({
    title: "Column chart",
    description:
      "Columns side by side, with round amounts up the side. Pointing at one says how much it is, in its `amount`. It's also a list, so screen readers say the same. Names shorten to one letter when there's no room.",
    render: () =>
      columnChart({
        label: "Books read each month",
        items: [
          { label: "Jan", value: 4, amount: "4 books" },
          { label: "Feb", value: 2, amount: "2 books" },
          { label: "Mar", value: 5, amount: "5 books" },
          { label: "Apr", value: 3, amount: "3 books" },
          { label: "May", value: 7, amount: "7 books" },
          { label: "Jun", value: 6, amount: "6 books" },
        ],
      }),
  }),

  example({
    title: "Column chart — links",
    description:
      "With an `href`, the whole column is a link. `current` marks the one that's being shown. Use `name` to say what it is in full, and `note` for a quieter second line. `format` writes the amounts, also the ones up the side.",
    render: () =>
      columnChart({
        label: "Spending each month",
        format: (n) => `€${n}`,
        items: [
          { label: "Nov", name: "November 2025", value: 1240, href: "#", note: 2025 },
          { label: "Dec", name: "December 2025", value: 1890, href: "#" },
          { label: "Jan", name: "January 2026", value: 960, href: "#", note: 2026 },
          { label: "Feb", name: "February 2026", value: 1120, href: "#", current: true },
          { label: "Mar", name: "March 2026", value: 1310, href: "#" },
          { label: "Apr", name: "April 2026", value: 1075, href: "#" },
        ],
      }),
    ruby: `column_chart({
  label: "Spending each month",
  format: ->(n) { "€#{n}" },
  items: [
    { label: "Nov", name: "November 2025", value: 1240, href: "#", note: 2025 },
    { label: "Dec", name: "December 2025", value: 1890, href: "#" },
    { label: "Jan", name: "January 2026", value: 960, href: "#", note: 2026 },
    { label: "Feb", name: "February 2026", value: 1120, href: "#", current: true },
    { label: "Mar", name: "March 2026", value: 1310, href: "#" },
    { label: "Apr", name: "April 2026", value: 1075, href: "#" },
  ],
})`,
  }),

  example({
    title: "Column chart — side by side",
    description:
      "Give each `value` more than one number to put columns beside each other, and say what they are with `series`, which also adds the list of colors above.",
    render: () =>
      columnChart({
        label: "Visitors each day",
        series: [{ label: "This week" }, { label: "Last week", color: "rest" }],
        items: [
          { label: "Mon", value: [180, 150] },
          { label: "Tue", value: [210, 190] },
          { label: "Wed", value: [165, 205] },
          { label: "Thu", value: [240, 180] },
          { label: "Fri", value: [320, 260] },
        ],
      }),
  }),

  example({
    title: "Column chart — below zero",
    description: "Numbers below 0 go down. Any column can have a `color` of its own.",
    render: () =>
      columnChart({
        label: "Saved each month",
        items: [
          { label: "Jan", value: 120, amount: "€120" },
          { label: "Feb", value: 80, amount: "€80" },
          { label: "Mar", value: -60, amount: "€60 less", color: "danger" },
          { label: "Apr", value: 150, amount: "€150" },
        ],
      }),
  }),

  example({
    title: "Column chart — a small one",
    description:
      "Leave out the amounts up the side with `axis: false`, and the labels too. Set `--klods-chart-height` to change its height, and `max` to put several charts on the same scale.",
    render: () =>
      columnChart({
        label: "Steps each day",
        axis: false,
        max: 12000,
        style: "--klods-chart-height: 3rem; max-width: 12rem",
        items: [
          { name: "Monday", value: 6200 },
          { name: "Tuesday", value: 8100 },
          { name: "Wednesday", value: 4300 },
          { name: "Thursday", value: 9800 },
          { name: "Friday", value: 7400 },
          { name: "Saturday", value: 11900 },
          { name: "Sunday", value: 3100 },
        ],
      }),
  }),
];
