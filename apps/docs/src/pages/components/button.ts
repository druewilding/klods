import type { KlodsNode } from "klods-js";
import { alert, button, cluster, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Button";
export const anchor = "button";

export const examples: KlodsNode[] = [
  example({
    title: "Button",
    render: () =>
      cluster([
        button("Default"),
        button({ variant: "primary" }, "Primary"),
        button({ variant: "danger" }, "Danger"),
        button({ variant: "ghost" }, "Ghost"),
      ]),
  }),

  example({
    title: "Button sizes",
    description:
      "`size` makes a button smaller or larger. A small one fits beside text or in a card's footer; a large one is for the main thing to do. On touch screens, they're all at least 44px high, so that they're easy to tap.",
    render: () =>
      stack({ gap: 4 }, [
        cluster({ align: "center" }, [
          button({ size: "small" }, "Small"),
          button("Medium"),
          button({ size: "large" }, "Large"),
        ]),
        cluster({ align: "center" }, [
          button({ variant: "primary", size: "small" }, "Small"),
          button({ variant: "primary" }, "Medium"),
          button({ variant: "primary", size: "large" }, "Large"),
        ]),
      ]),
  }),

  example({
    title: "Ghost danger button",
    description:
      "`variant: \"ghost-danger\"` gives a ghost button red text, and a light red background when you point at it. It's for actions like Reset that shouldn't shout. In HTML, use the `ghost` and `danger` classes together.",
    render: () =>
      cluster([button({ variant: "primary" }, "Start project"), button({ variant: "ghost-danger" }, "Reset")]),
  }),

  example({
    title: "Disabled button",
    description:
      "A disabled button is dimmed and doesn't react to the pointer. For a link, which can't be disabled, pass aria-disabled instead.",
    render: () =>
      cluster([
        button({ disabled: true }, "Default"),
        button({ variant: "primary", disabled: true }, "Primary"),
        button({ variant: "danger", disabled: true }, "Danger"),
        button({ variant: "ghost", disabled: true }, "Ghost"),
        button({ variant: "ghost-danger", disabled: true }, "Ghost danger"),
        button({ href: "#", "aria-disabled": "true" }, "Link"),
      ]),
  }),

  example({
    title: "Button as link",
    description:
      "Pass href and the builder renders an <a> instead of a <button> — same classes, valid HTML. All variants and extra attributes still work.",
    render: () =>
      cluster([
        button({ href: "#" }, "Default link"),
        button({ href: "#", variant: "primary" }, "Primary link"),
        button({ href: "#", variant: "ghost" }, "Ghost link"),
      ]),
  }),

  example({
    title: "Extending — pass through any attribute",
    description: "Every builder accepts class, id, data-*, aria-*, style, event handlers, etc.",
    render: () =>
      button(
        {
          variant: "primary",
          id: "save-btn",
          class: "my-tracker",
          "data-event": "click_save",
          "aria-label": "Save the document",
          onClick: () => alert("(no-op in the docs)"),
        },
        "Save"
      ),
  }),
];
