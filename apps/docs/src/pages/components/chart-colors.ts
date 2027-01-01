import type { KlodsNode } from "klods-js";
import { barList, code } from "klods-js";

import { example } from "../../example.js";

export const label = "Chart colors";
export const anchor = "chart-colors";

export const examples: KlodsNode[] = [
  example({
    title: "Chart colors",
    description:
      "Seven colors for each theme, and a gray called `rest` for everything else together. Use them in order, and they can be told apart where they touch, also by people who see colors differently. Keep the same color for the same thing everywhere, and always say what it is in words too. When there's only one kind of thing to show, one color is enough.",
    render: () =>
      barList({
        "aria-label": "Every chart color",
        items: [
          { label: "Color 1", value: 8, amount: code("--klods-chart-1"), color: 1 },
          { label: "Color 2", value: 7, amount: code("--klods-chart-2"), color: 2 },
          { label: "Color 3", value: 6, amount: code("--klods-chart-3"), color: 3 },
          { label: "Color 4", value: 5, amount: code("--klods-chart-4"), color: 4 },
          { label: "Color 5", value: 4, amount: code("--klods-chart-5"), color: 5 },
          { label: "Color 6", value: 3, amount: code("--klods-chart-6"), color: 6 },
          { label: "Color 7", value: 2, amount: code("--klods-chart-7"), color: 7 },
          { label: "The rest", value: 1, amount: code("--klods-chart-rest"), color: "rest" },
        ],
      }),
  }),
];
