import type { KlodsNode } from "klods-js";
import { button, card, emptyState, searchIcon, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Empty state";
export const anchor = "empty-state";

export const examples: KlodsNode[] = [
  example({
    title: "Empty state",
    description:
      "What a page says when there's nothing in it yet. Every part is optional. The heading is only bold text, so use an `h2` in it if it should be a real heading.",
    render: () =>
      emptyState(
        {
          picture: "🧶",
          heading: "No projects yet",
          actions: button({ variant: "primary" }, "Add a project"),
        },
        "Keep your patterns, yarn and notes together, one project at a time."
      ),
  }),

  example({
    title: "Empty state — in a card, with an icon",
    description:
      "The picture can be an emoji, an icon, or an image or SVG of your own, up to 8rem wide. Screen readers skip an emoji.",
    render: () =>
      card(
        emptyState(
          {
            picture: searchIcon({ size: "large" }),
            heading: "Nothing found",
            actions: [button("Clear the search"), button({ variant: "ghost" }, "See all patterns")],
          },
          "Try fewer words, or only part of a name."
        )
      ),
  }),

  example({
    title: "Empty state — small",
    description:
      "With the picture beside the words, for a smaller part of a page. It's good for saying that all is well, too.",
    render: () =>
      stack({ gap: 4 }, [
        card(emptyState({ size: "small", picture: "🎉", heading: "All done!" }, "There's nothing left on your list.")),
        card(
          emptyState(
            { size: "small", picture: "🪴", actions: button({ size: "small" }, "Add a plant") },
            "There's nothing in the garden yet. Add your first plant, and I'll remind you when it needs water."
          )
        ),
      ]),
  }),
];
