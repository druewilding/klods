import type { KlodsNode } from "klods-js";
import {
  checkbox,
  cluster,
  div,
  field,
  input,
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
  strong,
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
              p("klods is made of tiny, themeable pieces that snap together like lego."),
              p("It ships two packages — klods-css for styles and klods-js for TypeScript builders."),
            ]),
          ])
        ),
      ]),
  }),

  example({
    title: "Modal — form",
    description:
      "Paragraphs, fields and tick boxes in the body go one above another, evenly spaced. Text with `strong`, a link or other inline elements in it goes in a `p`: a body with those, or buttons, directly inside it isn't spaced.",
    render: () =>
      div([
        modalTrigger("Save build"),
        modal(
          modalPanel([
            modalHeader([modalTitle("Save build"), modalClose()]),
            modalBody([
              p(["Your build goes in ", strong("My builds"), ", where only you can see it."]),
              field({ label: "Name" }, (id) => input({ id, value: "Castle" })),
              checkbox({ label: "Keep the instructions", checked: true }),
              checkbox({ label: "Take it apart afterwards" }),
            ]),
            modalActions([modalDismiss({ variant: "primary" }, "Save"), modalDismiss("Cancel")]),
          ])
        ),
      ]),
  }),

  example({
    title: "Modal — initial focus",
    description:
      "An open modal focuses its first control, which is usually the ×. Put `autofocus` on something else to focus that instead: a field, so you can type straight away, or a button, so Enter presses it. When an action can't be undone, focus the safe choice.",
    render: () =>
      cluster([
        modalTrigger("Name build"),
        modal(
          modalPanel([
            modalHeader([modalTitle("Name this build"), modalClose()]),
            modalBody(field({ label: "Build name" }, (id) => input({ id, autofocus: true }))),
            modalActions([modalDismiss({ variant: "primary" }, "Save"), modalDismiss("Cancel")]),
          ])
        ),
        modalTrigger("Delete build"),
        modal(
          modalPanel([
            modalHeader([modalTitle("Delete this build?"), modalClose()]),
            modalBody("The build and its instructions will be gone for good."),
            modalActions([modalDismiss({ variant: "danger" }, "Delete"), modalDismiss({ autofocus: true }, "Keep it")]),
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

  example({
    title: "Modal — long content",
    description:
      "A modal is at most 36rem tall, or 80% of the window (`--klods-modal-max-height`). When its body has more to show, the body scrolls and the title, the × and the actions stay put. In Chrome, Edge and Safari, its scrollbar stays in view. A tooltip near the edge of a scrolling body is cut off, so keep tooltips in the header or the actions.",
    render: () =>
      div([
        modalTrigger("Read the terms"),
        modal(
          modalPanel([
            modalHeader([modalTitle("Terms of play"), modalClose()]),
            modalBody([
              p("1. Every brick snaps onto every other brick, whatever its size or color."),
              p("2. Any brick can be taken off again, without breaking the bricks around it."),
              p("3. Bricks come in a handful of shapes, and each shape does one job well."),
              p("4. A brick takes its colors from the theme, so a whole build can change at once."),
              p("5. Bricks keep their spacing to themselves, so a build lines up on its own."),
              p("6. A brick that's switched off looks switched off, and says why when it can."),
              p("7. Every brick can be reached with the keyboard, and shows where the focus is."),
              p("8. A brick reads the same in light and dark, and with the motion turned down."),
              p("9. Bricks don't need JavaScript to look right, only to do more."),
              p("10. When a build is too big for the table, it scrolls, and the edges stay put."),
            ]),
            modalActions([modalDismiss({ variant: "primary" }, "Agree"), modalDismiss("Cancel")]),
          ])
        ),
      ]),
  }),
];
