import type { KlodsNode } from "klods-js";
import { button, card, cardBody, cardFooter, cardLink, cardTitle, span } from "klods-js";

import { example } from "../../example.js";

export const label = "Card";
export const anchor = "card";

export const examples: KlodsNode[] = [
  example({
    title: "Card",
    render: () =>
      card({ style: "max-width: 24rem;" }, [
        cardTitle("Cozy card"),
        cardBody("Cards stack a title, a body and an optional footer with sensible spacing."),
        cardFooter([button({ variant: "primary" }, "OK"), button("Cancel")]),
      ]),
  }),
  example({
    title: "Elevated card",
    description: "Add `elevated: true` to make the card stand out from the background with a shadow.",
    render: () =>
      card({ elevated: true, style: "max-width: 24rem;" }, [
        cardTitle("Cozy card"),
        cardBody("Cards stack a title, a body and an optional footer with sensible spacing."),
        cardFooter([button({ variant: "primary" }, "OK"), button("Cancel")]),
      ]),
  }),
  example({
    title: "Clickable card",
    description:
      "Add `clickable: true` and put a `cardLink` in the title, and clicking anywhere on the card follows it. With an `href` it's a link, and without one it's a button. Other buttons in the card still work.",
    render: () =>
      card({ clickable: true, style: "max-width: 24rem;" }, [
        cardTitle(cardLink({ href: "#clickable-card" }, "Cozy card")),
        cardBody("The whole card is one link, so screen readers and keyboards meet it just once."),
        cardFooter({ class: "klods-spread" }, [
          span({ class: "klods-muted" }, "Step 4 of 9"),
          button({ variant: "primary", size: "small" }, "Resume"),
        ]),
      ]),
  }),
];
