import type { KlodsNode } from "klods-js";
import {
  div,
  modal,
  modalActions,
  modalBody,
  modalClose,
  modalDismiss,
  modalHeader,
  modalPanel,
  modalTitle,
  modalTrigger,
  p,
} from "klods-js";

import { example } from "../../example.js";

export const label = "Modal";
export const anchor = "modal";

export const examples: KlodsNode[] = [
  example({
    title: "Modal",
    description:
      "Built on the native `<dialog>` element. Use `modalTrigger` to open, `modalClose` to dismiss with the × button, and `modalDismiss` for action buttons — all wire up automatically.",
    render: () =>
      div([
        modalTrigger({ variant: "primary" }, "Open modal"),
        modal(
          modalPanel([
            modalHeader([modalTitle("Confirm action"), modalClose()]),
            modalBody("Are you sure you want to continue? This action cannot be undone."),
            modalActions([modalDismiss({ variant: "primary" }, "Confirm"), modalDismiss("Cancel")]),
          ])
        ),
      ]),
  }),

  example({
    title: "Modal — info",
    description: "A simpler modal with no footer actions — just a dismiss button in the header.",
    render: () =>
      div([
        modalTrigger("Show info"),
        modal(
          modalPanel([
            modalHeader([modalTitle("What is klods?"), modalClose()]),
            modalBody([
              p("klods is a tiny, opinionated, fully themeable HTML/CSS/JS component library."),
              p("It ships two packages — klods-css for styles and klods-js for TypeScript builders."),
            ]),
          ])
        ),
      ]),
  }),

  example({
    title: "Modal — can't be closed yet",
    description:
      "Disable the × while the modal mustn't close, such as while something is saving, and it's dimmed. Escape closes a `<dialog>` on its own, so `onCancel` stops that too.",
    render: () =>
      div([
        modalTrigger("Save changes"),
        modal(
          { onCancel: (event: Event) => event.preventDefault() },
          modalPanel([
            modalHeader([modalTitle("Saving…"), modalClose({ disabled: true })]),
            modalBody("Your changes are being saved. The × comes back when they're done."),
            modalActions(modalDismiss({ variant: "primary" }, "Done")),
          ])
        ),
      ]),
  }),

  example({
    title: "Modal — lighter backdrop",
    description:
      "Behind an open modal, the page is shaded and blurred. Set `--klods-modal-backdrop` and `--klods-modal-backdrop-blur` on the modal, or on anything around it, to change them. Here the page stays easy to read.",
    render: () =>
      div([
        modalTrigger("Open with a lighter backdrop"),
        modal(
          { style: "--klods-modal-backdrop: oklch(0% 0 0 / 45%); --klods-modal-backdrop-blur: 1px" },
          modalPanel([
            modalHeader([modalTitle("A lighter backdrop"), modalClose()]),
            modalBody("The page behind is shaded less and only blurred a little."),
          ])
        ),
      ]),
  }),
];
