import type { KlodsNode } from "klods-js";
import { branchIcon, checkCircleIcon, showToast, spinner, statusBar, statusBarItem } from "klods-js";

import { example } from "../../example.js";

export const label = "Status bar";
export const anchor = "status-bar";

export const examples: KlodsNode[] = [
  example({
    title: "Status bar",
    description:
      "A strip along the bottom of an app, with short bits of text in a row. An item can have an `icon`, `button: true` makes it a button, and `grow` gives it the room that's left, so the items after it go to the end.",
    render: () =>
      statusBar([
        statusBarItem(
          {
            icon: checkCircleIcon({ size: "small" }),
            button: true,
            grow: true,
            title: "Show what happened lately",
            onClick: () => showToast("Pulled 3 commits from origin"),
          },
          "Pulled 3 commits from origin"
        ),
        statusBarItem({ icon: branchIcon({ size: "small" }) }, "main"),
        statusBarItem("Ln 12, Col 4"),
      ]),
  }),
  example({
    title: "Status bar — text that doesn't fit",
    description:
      "Text that doesn't fit ends in an ellipsis, so put the whole of it in `title` too. A `spinner()` shows that something is happening.",
    render: () =>
      statusBar({ style: "max-width: 20rem" }, [
        statusBarItem(
          { icon: spinner(), grow: true, title: "Pushing feature/status-bar to origin…" },
          "Pushing feature/status-bar to origin…"
        ),
        statusBarItem("Ln 12, Col 4"),
      ]),
  }),
];
