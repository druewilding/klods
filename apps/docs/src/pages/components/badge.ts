import type { KlodsNode } from "klods-js";
import { badge, cluster } from "klods-js";

import { example } from "../../example.js";

export const label = "Badge";
export const anchor = "badge";

export const examples: KlodsNode[] = [
  example({
    title: "Badge",
    description: "For a color of your own, leave out the variant and set `--klods-badge-bg` and `--klods-badge-fg`.",
    render: () =>
      cluster([
        badge("default"),
        badge({ variant: "accent" }, "accent"),
        badge({ variant: "success" }, "success"),
        badge({ variant: "warning" }, "warning"),
        badge({ variant: "info" }, "info"),
        badge({ variant: "danger" }, "danger"),
        badge({ style: "--klods-badge-bg: #0e7490; --klods-badge-fg: #ffffff" }, "any color"),
      ]),
  }),

  example({
    title: "Badge — outline",
    description:
      "`outline` draws a ring and text in the variant's color, to tell two kinds of badge apart. For a color of your own, leave out the variant and set `--klods-badge-color`.",
    render: () =>
      cluster([
        badge({ outline: true }, "default"),
        badge({ variant: "accent", outline: true }, "accent"),
        badge({ variant: "success", outline: true }, "success"),
        badge({ variant: "warning", outline: true }, "warning"),
        badge({ variant: "info", outline: true }, "info"),
        badge({ variant: "danger", outline: true }, "danger"),
        badge({ outline: true, style: "--klods-badge-color: #0e7490" }, "any color"),
      ]),
  }),

  example({
    title: "Badge — long text",
    description:
      "With `truncate`, a badge stays on one line and is never wider than what it's in: long text ends in an ellipsis. Set a `max-width` to make it shorter still, and a `title` to show the whole text on hover.",
    render: () =>
      cluster({ gap: 2, style: "max-width: 20rem" }, [
        badge({ truncate: true }, "main"),
        badge(
          { variant: "accent", truncate: true, title: "feature/snap-every-brick-onto-every-other-brick" },
          "feature/snap-every-brick-onto-every-other-brick"
        ),
        badge(
          { variant: "info", truncate: true, title: "fix/loose-bricks", style: "max-width: 6rem" },
          "fix/loose-bricks"
        ),
      ]),
  }),
];
