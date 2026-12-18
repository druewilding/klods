import { describe, expect, it } from "vitest";

import { modal, modalPanel } from "../src/index.js";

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
});
