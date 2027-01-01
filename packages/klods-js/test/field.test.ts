import { describe, expect, it } from "vitest";

import { field, input, switchInput } from "../src/index.js";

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

  it("keeps the control's own description, before its help or error", () => {
    const weekly = (props: { help?: string; error?: string }) =>
      field({ label: "Email", id: "email", ...props }, () =>
        switchInput({ label: "Weekly", note: "Every Monday" })
      ).toString();
    expect(weekly({ help: "Change it any time." })).toContain('aria-describedby="klods-switch-weekly-note email-help"');
    expect(weekly({ error: "Not saved." })).toContain('aria-describedby="klods-switch-weekly-note email-error"');
    expect(weekly({})).toContain('aria-describedby="klods-switch-weekly-note"');
  });
});
