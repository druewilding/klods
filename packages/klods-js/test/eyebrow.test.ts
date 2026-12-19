import { describe, expect, it } from "vitest";

import { eyebrow, h2 } from "../src/index.js";

describe("eyebrow", () => {
  it("is a muted paragraph by default", () => {
    expect(eyebrow("Chapter 2").toString()).toBe('<p class="klods-eyebrow">Chapter 2</p>');
  });

  it("adds klods-eyebrow--accent for the accent variant", () => {
    expect(eyebrow({ variant: "accent" }, "Cast on").toString()).toBe(
      '<p class="klods-eyebrow klods-eyebrow--accent">Cast on</p>'
    );
  });

  it("adds no class for the default variant", () => {
    expect(eyebrow({ variant: "default" }, "Chapter 2").toString()).toBe('<p class="klods-eyebrow">Chapter 2</p>');
  });

  it("can be a heading, with the class on an h2", () => {
    expect(h2({ class: "klods-eyebrow" }, "Techniques").toString()).toBe('<h2 class="klods-eyebrow">Techniques</h2>');
  });
});
