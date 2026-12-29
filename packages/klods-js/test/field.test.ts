import { describe, expect, it } from "vitest";

import { field, input } from "../src/index.js";

describe("field", () => {
  it("makes the control's id from the label", () => {
    const html = field({ label: "Email address" }, (id) => input({ id })).toString();
    expect(html).toContain('<label for="klods-field-email-address"');
    expect(html).toContain('<input id="klods-field-email-address"');
  });

  it("uses an id of your own for the label, the control and the help text", () => {
    const html = field({ label: "Email address", id: "billing-email", help: "For receipts." }, (id) =>
      input({ id })
    ).toString();
    expect(html).toContain('<label for="billing-email"');
    expect(html).toMatch(/<input id="billing-email"[^>]* aria-describedby="billing-email-help"/);
    expect(html).toContain('<p id="billing-email-help"');
    expect(html).not.toContain("klods-field-email-address");
  });
});
