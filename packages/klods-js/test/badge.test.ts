import { describe, expect, it } from "vitest";

import { badge } from "../src/index.js";

describe("badge", () => {
  it("has no modifiers by default", () => {
    expect(badge("main").toString()).toBe('<span class="klods-badge">main</span>');
  });

  it("draws an outline, along with a variant", () => {
    expect(badge({ outline: true }, "main").toString()).toBe(
      '<span class="klods-badge klods-badge--outline">main</span>'
    );
    expect(badge({ variant: "accent", outline: true }, "main").toString()).toBe(
      '<span class="klods-badge klods-badge--accent klods-badge--outline">main</span>'
    );
  });

  it("doesn't draw an outline with outline: false", () => {
    expect(badge({ outline: false }, "main").toString()).toBe('<span class="klods-badge">main</span>');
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
