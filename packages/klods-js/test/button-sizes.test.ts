import { describe, expect, it } from "vitest";

import { button } from "../src/index.js";

describe("button sizes", () => {
  it("adds klods-button--sm for small", () => {
    expect(button({ size: "small" }, "Resume").toString()).toBe(
      '<button type="button" class="klods-button klods-button--sm">Resume</button>'
    );
  });

  it("adds klods-button--lg for large, alongside the variant", () => {
    expect(button({ variant: "primary", size: "large" }, "Next").toString()).toBe(
      '<button type="button" class="klods-button klods-button--primary klods-button--lg">Next</button>'
    );
  });

  it("adds no class for medium, the default", () => {
    expect(button({ size: "medium" }, "Save").toString()).toBe(
      '<button type="button" class="klods-button">Save</button>'
    );
  });

  it("sizes a link button too", () => {
    expect(button({ href: "#", size: "small" }, "More").toString()).toBe(
      '<a href="#" class="klods-button klods-button--sm">More</a>'
    );
  });
});
