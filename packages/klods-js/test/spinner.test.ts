import { describe, expect, it } from "vitest";

import { spinner } from "../src/index.js";

describe("spinner", () => {
  it("renders a span hidden from screen readers", () => {
    expect(spinner().toString()).toBe('<span aria-hidden="true" class="klods-spinner"></span>');
  });

  it("is read out as its label when it has one", () => {
    expect(spinner({ label: "Loading" }).toString()).toBe(
      '<span aria-label="Loading" role="img" class="klods-spinner"></span>'
    );
  });

  it("keeps extra classes and attributes", () => {
    expect(spinner({ class: "x", id: "s" }).toString()).toBe(
      '<span id="s" aria-hidden="true" class="klods-spinner x"></span>'
    );
  });
});
