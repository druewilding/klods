import type { KlodsNode } from "klods-js";
import { lineChart } from "klods-js";

import { example } from "../../example.js";

export const label = "Line chart";
export const anchor = "line-chart";

export const examples: KlodsNode[] = [
  example({
    title: "Line chart",
    description:
      "A line through some numbers, which takes the same items as `columnChart`. The curve never goes past the numbers. Only the first and last labels are shown, and pointing at the chart says the others.",
    render: () =>
      lineChart({
        label: "Temperature in June, in °C",
        items: [
          { label: "1 Jun", value: 14, amount: "14 °C" },
          { label: "5 Jun", value: 17, amount: "17 °C" },
          { label: "9 Jun", value: 16, amount: "16 °C" },
          { label: "13 Jun", value: 21, amount: "21 °C" },
          { label: "17 Jun", value: 24, amount: "24 °C" },
          { label: "21 Jun", value: 19, amount: "19 °C" },
          { label: "25 Jun", value: 20, amount: "20 °C" },
          { label: "29 Jun", value: 23, amount: "23 °C" },
        ],
      }),
  }),

  example({
    title: "Line chart — below zero",
    description: "Use `belowZero` for another color below 0, when that means something.",
    render: () =>
      lineChart({
        label: "Money in the account",
        belowZero: "danger",
        items: [
          { label: "1 May", value: 420, amount: "€420" },
          { label: "8 May", value: 260, amount: "€260" },
          { label: "15 May", value: 90, amount: "€90" },
          { label: "22 May", value: -110, amount: "−€110" },
          { label: "29 May", value: -40, amount: "−€40" },
          { label: "31 May", value: 380, amount: "€380" },
        ],
      }),
  }),

  example({
    title: "Line chart — compared with what's usual",
    description:
      "Give each `value` more than one number for more lines, and say what they are with `series`. `dashed` is for what you compare with, and `null` is where there's nothing yet. With `steps`, a line is level until the next number, for a total that grows.",
    render: () =>
      lineChart({
        label: "Spending in June, compared with what's usual",
        steps: true,
        series: [{ label: "June" }, { label: "Usually", color: "rest", dashed: true }],
        items: [
          { label: "1 Jun", value: [600, 620] },
          { label: "5 Jun", value: [680, 700] },
          { label: "10 Jun", value: [840, 790] },
          { label: "15 Jun", value: [910, 860] },
          { label: "20 Jun", value: [null, 980] },
          { label: "25 Jun", value: [null, 1060] },
          { label: "30 Jun", value: [null, 1150] },
        ],
      }),
  }),

  example({
    title: "Line chart — not from zero",
    description:
      "0 has a place on the chart, so that a small change doesn't look like a big one. For numbers that are never near it, say where to start with `min`.",
    render: () =>
      lineChart({
        label: "Height of a sunflower, in cm",
        min: 150,
        color: 5,
        items: [
          { label: "Week 1", value: 152, amount: "152 cm" },
          { label: "Week 2", value: 161, amount: "161 cm" },
          { label: "Week 3", value: 174, amount: "174 cm" },
          { label: "Week 4", value: 181, amount: "181 cm" },
          { label: "Week 5", value: 183, amount: "183 cm" },
        ],
      }),
  }),
];
