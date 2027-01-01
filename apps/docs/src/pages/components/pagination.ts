import type { KlodsNode } from "klods-js";
import { pagination, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Pagination";
export const anchor = "pagination";

export const examples: KlodsNode[] = [
  example({
    title: "Pagination",
    description:
      "For a long list that's split into pages. Leave out `previous` on the first page and `next` on the last, and everything else stays where it is.",
    render: () =>
      stack({ gap: 4 }, [
        pagination({ next: "#pagination", "aria-label": "The first page" }, "Page 1 of 5"),
        pagination({ previous: "#pagination", next: "#pagination", "aria-label": "In the middle" }, "Page 2 of 5"),
        pagination({ previous: "#pagination", "aria-label": "The last page" }, "Page 5 of 5"),
      ]),
  }),

  example({
    title: "Pagination — your own words",
    description: "Such as for a diary, with a page for each day or month. What came before goes on the left.",
    render: () =>
      stack({ gap: 4 }, [
        pagination(
          {
            previous: "#pagination-your-own-words",
            previousLabel: "Older",
            next: "#pagination-your-own-words",
            nextLabel: "Newer",
            "aria-label": "Days",
          },
          "12 May 2026"
        ),
        pagination({
          previous: "#pagination-your-own-words",
          previousLabel: "April 2026",
          next: "#pagination-your-own-words",
          nextLabel: "June 2026",
          "aria-label": "Months",
        }),
      ]),
  }),
];
