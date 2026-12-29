import { describe, expect, it } from "vitest";

import { badge } from "../src/index.js";

describe("badge", () => {
  it("has no modifiers by default", () => {
    expect(badge("main").toString()).toBe('<span class="klods-badge">main</span>');
  });

  it("truncates long text, along with a variant", () => {
    expect(badge({ variant: "accent", truncate: true }, "main").toString()).toBe(
      '<span class="klods-badge klods-badge--accent klods-badge--truncate">main</span>'
    );
  });

  it("doesn't truncate with truncate: false", () => {
    expect(badge({ truncate: false }, "main").toString()).toBe('<span class="klods-badge">main</span>');
  });
});
