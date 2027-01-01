import type { KlodsNode } from "klods-js";
import { card, grid, stat } from "klods-js";

import { example } from "../../example.js";

export const label = "Stat";
export const anchor = "stat";

export const examples: KlodsNode[] = [
  example({
    title: "Stat",
    description: "One big number, such as a total or a balance. The label is optional.",
    render: () => stat({ label: "Yarn fund" }, "€1,240.00"),
  }),

  example({
    title: "Stat — status colors",
    description:
      "Use `variant` for a number in a status color. Not everyone can tell the colors apart, so let a sign or the label say it too.",
    render: () =>
      grid({ cols: 3 }, [
        card(stat({ label: "Money in", variant: "success" }, "+€620.00")),
        card(stat({ label: "Money out" }, "−€485.50")),
        card(stat({ label: "Over budget", variant: "danger" }, "€35.50")),
      ]),
  }),
];
