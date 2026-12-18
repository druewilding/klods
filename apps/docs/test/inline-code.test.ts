import { describe, expect, it } from "vitest";

import { inlineCode } from "../src/inline-code.js";

const html = (text: string) => inlineCode(text).map(String).join("");

describe("inlineCode", () => {
  it("turns text between backticks into code", () => {
    expect(html("Pass `duration: 0` to keep it.")).toBe("Pass <code>duration: 0</code> to keep it.");
  });

  it("handles several, and code at the start", () => {
    expect(html("`a` and `b`")).toBe("<code>a</code> and <code>b</code>");
  });

  it("leaves text without backticks as it is", () => {
    expect(inlineCode("Plain text.")).toEqual(["Plain text."]);
  });

  it("escapes HTML in the code", () => {
    expect(html("Use `<dialog>`.")).toBe("Use <code>&lt;dialog&gt;</code>.");
  });
});
