import { describe, expect, it } from "vitest";

import { input, inputStack, select, textarea } from "../src/index.js";

describe("inputStack", () => {
  it("renders a group with the base class", () => {
    expect(inputStack().toString()).toBe('<div role="group" class="klods-input-stack"></div>');
  });

  it("takes an aria-label and an extra class", () => {
    expect(inputStack({ "aria-label": "Commit message", class: "x" }).toString()).toBe(
      '<div role="group" aria-label="Commit message" class="klods-input-stack x"></div>'
    );
  });

  it("keeps its controls in order", () => {
    const html = inputStack([input({ placeholder: "Subject" }), select("x"), textarea({ rows: 3 })]).toString();
    expect(html).toMatch(/^<div role="group" class="klods-input-stack"><input [^>]*klods-input/);
    expect(html.indexOf("klods-select-wrapper")).toBeGreaterThan(html.indexOf("klods-input"));
    expect(html).toMatch(/<textarea rows="3" class="klods-textarea"><\/textarea><\/div>$/);
  });
});
