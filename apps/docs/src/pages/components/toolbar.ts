import type { KlodsNode } from "klods-js";
import {
  branchIcon,
  downloadIcon,
  folderIcon,
  showToast,
  span,
  spread,
  stack,
  strong,
  toolbar,
  toolbarButton,
  toolbarGroup,
  uploadIcon,
} from "klods-js";

import { example } from "../../example.js";

export const label = "Toolbar";
export const anchor = "toolbar";

export const examples: KlodsNode[] = [
  example({
    title: "Toolbar",
    description:
      "Icon buttons with a short label under each, in groups with a line between them. Give the toolbar an `aria-label`. It's one stop for Tab, and ← and → move between its buttons.",
    render: () =>
      toolbar({ "aria-label": "Repository" }, [
        toolbarGroup(toolbarButton({ icon: folderIcon(), label: "Open", title: "Open a folder" })),
        toolbarGroup([
          toolbarButton({ icon: branchIcon(), label: "Branch" }),
          toolbarButton({ icon: downloadIcon(), label: "Pull" }),
          toolbarButton({ icon: uploadIcon(), label: "Push", disabled: true }),
        ]),
      ]),
  }),
  example({
    title: "Toolbar — counts",
    description:
      'A `count` shows in the icon\'s corner, and over 99 it shows "99+". Screen readers hear it after the label, so say what it counts with `countLabel`.',
    render: () =>
      toolbar({ "aria-label": "Sync" }, [
        toolbarButton({ icon: downloadIcon(), label: "Pull", count: 3, countLabel: "3 to pull" }),
        toolbarButton({ icon: uploadIcon(), label: "Push", count: 120, countLabel: "120 to push" }),
      ]),
  }),
  example({
    title: "Toolbar — on the right",
    description: "In a `spread`, beside a title, it goes to the right, as at the top of an app.",
    ruby: false,
    render: () =>
      spread([
        stack({ gap: 0 }, [strong("klods"), span({ class: "klods-muted" }, "main")]),
        toolbar({ "aria-label": "Repository" }, [
          toolbarGroup(toolbarButton({ icon: branchIcon(), label: "Branch" })),
          toolbarGroup([
            toolbarButton({ icon: downloadIcon(), label: "Pull", count: 3, countLabel: "3 to pull" }),
            toolbarButton({
              icon: uploadIcon(),
              label: "Push",
              menu: [
                { label: "Push", run: () => showToast("Pushed.") },
                "-",
                { label: "Force push", run: () => showToast({ variant: "danger" }, "Force pushed.") },
              ],
            }),
          ]),
        ]),
      ]),
  }),
  example({
    title: "Toolbar — with a menu",
    description:
      "With a `menu`, a ▾ beside the button opens more choices, and so does right-clicking the button. The items are the same as for `showMenu()`.",
    ruby: false,
    render: () =>
      toolbar({ "aria-label": "Sync" }, [
        toolbarButton({
          icon: downloadIcon(),
          label: "Pull",
          onClick: () => showToast("Pulled."),
          menu: [
            { label: "Pull", run: () => showToast("Pulled.") },
            "-",
            { label: "Pull with rebase", run: () => showToast("Pulled with rebase.") },
            { label: "Pull with a merge", run: () => showToast("Pulled with a merge.") },
          ],
        }),
        toolbarButton({
          icon: uploadIcon(),
          label: "Push",
          count: 2,
          countLabel: "2 to push",
          onClick: () => showToast("Pushed."),
          menu: [
            { label: "Push", run: () => showToast("Pushed.") },
            "-",
            { label: "Force push", run: () => showToast({ variant: "danger" }, "Force pushed.") },
          ],
        }),
      ]),
  }),
];
