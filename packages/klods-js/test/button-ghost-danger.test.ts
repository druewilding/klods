import { describe, expect, it } from "vitest";

import { button } from "../src/index.js";

describe("ghost-danger button", () => {
  it("adds both the ghost and danger classes", () => {
    expect(button({ variant: "ghost-danger" }, "Reset").toString()).toBe(
      '<button type="button" class="klods-button klods-button--ghost klods-button--danger">Reset</button>'
    );
  });

  it("works with a size and as a link", () => {
    expect(button({ href: "#", variant: "ghost-danger", size: "small" }, "Delete").toString()).toBe(
      '<a href="#" class="klods-button klods-button--ghost klods-button--danger klods-button--sm">Delete</a>'
    );
  });
});
