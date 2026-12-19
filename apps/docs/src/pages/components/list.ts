import type { KlodsNode } from "klods-js";
import { badge, card, cardTitle, chevRightIcon, list, listItem, showToast, step, steps } from "klods-js";

import { example } from "../../example.js";

export const label = "List";
export const anchor = "list";

export const examples: KlodsNode[] = [
  example({
    title: "List",
    render: () => list([listItem("Apples"), listItem("Bananas"), listItem("Cherries")]),
  }),

  example({
    title: "List — leading slot",
    render: () =>
      list([
        listItem({ lead: "✅" }, "Account verified"),
        listItem({ lead: "⚠️" }, "Payment required"),
        listItem({ lead: "❌" }, "Profile incomplete"),
      ]),
  }),

  example({
    title: "List — trailing slot",
    render: () =>
      list([
        listItem({ trail: badge({ variant: "accent" }, "New") }, "Messages"),
        listItem({ trail: badge("12") }, "Notifications"),
        listItem({ trail: badge("3") }, "Updates"),
      ]),
  }),

  example({
    title: "List — lead and trail",
    render: () =>
      list([
        listItem(
          { lead: badge({ variant: "accent" }, "JS"), trail: badge({ variant: "success" }, "Stable") },
          "klods-js"
        ),
        listItem(
          { lead: badge({ variant: "accent" }, "CSS"), trail: badge({ variant: "success" }, "Stable") },
          "klods-css"
        ),
        listItem({ lead: badge("Docs"), trail: badge({ variant: "danger" }, "Beta") }, "docs site"),
      ]),
  }),

  example({
    title: "List — navigation",
    render: () =>
      list([
        listItem({ href: "#", lead: "📨", trail: chevRightIcon() }, "Messages"),
        listItem({ href: "#", lead: "🔔", trail: chevRightIcon() }, "Notifications"),
        listItem({ href: "#", lead: "⚙️", trail: chevRightIcon() }, "Settings"),
      ]),
  }),

  example({
    title: "List — flush",
    render: () =>
      card([
        cardTitle("Shopping list"),
        list({ flush: true }, [listItem("Milk"), listItem("Eggs"), listItem("Bread")]),
      ]),
  }),

  example({
    title: "List — steps",
    description:
      '`steps` is a numbered list for checklists and tutorials. Tick steps off with `done`, and mark the one you\'re on with `current`. Screen readers hear "done" after a done step.',
    render: () =>
      steps([
        step({ done: true }, "Cast on 40 stitches"),
        step({ done: true }, "Knit 2 rows"),
        step({ current: true }, "Knit 2, purl 2 to the end of the row"),
        step("Repeat the last row 10 times"),
        step("Bind off"),
      ]),
  }),

  example({
    title: "List — steps you can jump to",
    description: "Give a step an `href` to make it a link, or an `onClick` to make it a button.",
    render: () =>
      steps([
        step({ done: true, onClick: () => showToast("Step 1") }, "Cast on 40 stitches"),
        step({ done: true, current: true, onClick: () => showToast("Step 2") }, "Knit 2 rows"),
        step({ onClick: () => showToast("Step 3") }, "Knit 2, purl 2 to the end of the row"),
      ]),
  }),
];
