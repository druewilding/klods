import type { KlodsNode } from "klods-js";
import { box, button, chevDownIcon, menu, menuItem, menuSeparator, showMenu, showToast } from "klods-js";

import { example } from "../../example.js";

export const label = "Menu";
export const anchor = "menu";

export const examples: KlodsNode[] = [
  example({
    title: "Menu",
    description:
      "A list of actions, with lines between groups. A `shortcut` only shows the shortcut: you set it up yourself. An item with `submenu` shows an arrow.",
    render: () =>
      menu([
        menuItem({ shortcut: "⌘X" }, "Cut"),
        menuItem({ shortcut: "⌘C" }, "Copy"),
        menuItem({ shortcut: "⌘V", disabled: true }, "Paste"),
        menuSeparator(),
        menuItem({ submenu: true }, "Share"),
        menuItem("Rename…"),
      ]),
  }),
  example({
    title: "Menu — right-click",
    description:
      "`showMenu(event, items)` opens a menu where you right-clicked, inside the window. ↑ and ↓ move through it, and → or a click opens a submenu. ← or Escape goes back. A click outside or scrolling the page closes it.",
    ruby: false,
    render: () =>
      box(
        {
          onContextMenu: (event: MouseEvent) =>
            showMenu(event, [
              { label: "Copy", shortcut: "⌘C", run: () => showToast("Copied.") },
              { label: "Paste", shortcut: "⌘V", disabled: true },
              "-",
              {
                label: "Share",
                items: [
                  { label: "Email", run: () => showToast("Shared by email.") },
                  { label: "Link", run: () => showToast("Link copied.") },
                ],
              },
            ]),
        },
        "Right-click here"
      ),
  }),
  example({
    title: "Menu — from a button",
    description: "For any other event, such as a click, it opens under the element that started it.",
    ruby: false,
    render: () =>
      button(
        {
          "aria-haspopup": "menu",
          onClick: (event: MouseEvent) =>
            showMenu(event, [
              { label: "Duplicate", run: () => showToast("Duplicated.") },
              { label: "Archive", run: () => showToast("Archived.") },
              "-",
              { label: "Delete", run: () => showToast({ variant: "danger" }, "Deleted.") },
            ]),
        },
        ["Actions", chevDownIcon({ size: "small" })]
      ),
  }),
];
