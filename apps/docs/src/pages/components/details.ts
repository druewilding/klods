import type { KlodsNode } from "klods-js";
import { details, li, p, stack, summary, ul } from "klods-js";

import { example } from "../../example.js";

export const label = "Details";
export const anchor = "details";

export const examples: KlodsNode[] = [
  example({
    title: "Details",
    render: () =>
      details([
        summary("What is klods?"),
        p(
          "klods is a CSS design system and TypeScript component library for building apps without a heavy JS framework."
        ),
      ]),
  }),

  example({
    title: "Details — open by default",
    description: "Pass open to expand the panel on first render.",
    render: () =>
      details({ open: true }, [
        summary("Answer visible on load"),
        p("The native open attribute is passed straight through to the <details> element."),
      ]),
  }),

  example({
    title: "Details — like a small button",
    description:
      'variant: "button" has no frame, and a summary that looks like a small button. Good for the rest of a list.',
    render: () =>
      stack({ gap: 3 }, [
        ul([li("Apples"), li("Bread"), li("Cheese")]),
        details({ variant: "button" }, [summary("See the rest"), ul([li("Dates"), li("Eggs")])]),
      ]),
  }),

  example({
    title: "Details — only a few words",
    description:
      'variant: "plain" is quieter still, for a little more about something, or for many of them on one page.',
    render: () =>
      stack({ gap: 2 }, [
        p("Your order is on its way."),
        details({ variant: "plain" }, [
          summary("Where is it now?"),
          p("It left the warehouse this morning, and should be with you tomorrow."),
        ]),
      ]),
  }),

  example({
    title: "Details — FAQ group",
    description:
      "Stack several details together for a FAQ list. Each item manages its own open/closed state natively — no JS required.",
    render: () =>
      stack({ gap: 2 }, [
        details([
          summary("Do I need a build step?"),
          p("No. You can link klods-css directly from a CDN and use BEM classes in plain HTML."),
        ]),
        details([
          summary("Can I use it with React or Vue?"),
          p(
            "Yes. The klods-js builders output plain HTML strings or DOM nodes, so they compose cleanly with any framework."
          ),
        ]),
        details([
          summary("Is it accessible?"),
          p(
            "Yes. The native <details>/<summary> elements have built-in keyboard support and are announced correctly by screen readers."
          ),
        ]),
      ]),
  }),
];
