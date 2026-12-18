import { describe, expect, it } from "vitest";

import { modal, modalActions, modalBody, modalHeader, modalPanel, modalTitle } from "../src/index.js";

describe("modal", () => {
  it("renders a dialog with the base class", () => {
    expect(modal().toString()).toBe('<dialog class="klods-modal"></dialog>');
  });

  // klods-css takes the backdrop's shade and blur from these tokens
  it("passes a style through, so the backdrop tokens can be set on it", () => {
    const style = "--klods-modal-backdrop: oklch(0% 0 0 / 45%); --klods-modal-backdrop-blur: 1px";
    expect(modal({ style }, modalPanel("Hi")).toString()).toBe(
      `<dialog style="${style}" class="klods-modal"><div class="klods-modal__panel">Hi</div></dialog>`
    );
  });

  // klods-css scrolls a long body, which only works with the body between the
  // header and the actions, straight inside the panel
  it("puts the header, body and actions straight inside the panel, in order", () => {
    const html = modalPanel([modalHeader(modalTitle("Title")), modalBody("Body"), modalActions("Actions")]).toString();
    expect(html).toBe(
      '<div class="klods-modal__panel">' +
        '<div class="klods-modal__header"><h2 class="klods-modal__title">Title</h2></div>' +
        '<div class="klods-modal__body">Body</div>' +
        '<div class="klods-modal__actions">Actions</div>' +
        "</div>"
    );
  });
});
