import { describe, expect, it } from "vitest";

import { avatar } from "../src/index.js";

describe("avatar", () => {
  it("shows an emoji that screen readers skip", () => {
    expect(avatar({ emoji: "🌱" }).toString()).toBe(
      '<span class="klods-avatar klods-avatar--emoji"><span aria-hidden="true">🌱</span></span>'
    );
  });

  it("says the name instead of the emoji, when there is one", () => {
    const html = avatar({ emoji: "🌱", name: "Garden" }).toString();
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Garden"');
    expect(html).toContain("🌱");
    expect(html).not.toContain("klods-avatar--initials");
  });

  it("takes a chart color, for an emoji or initials", () => {
    expect(avatar({ emoji: "🌱", color: 2 }).toString()).toContain("klods-avatar--tinted klods-chart-color-2");
    const initials = avatar({ name: "Ari Smith", color: 6 }).toString();
    expect(initials).toContain("klods-avatar--initials klods-avatar--tinted klods-chart-color-6");
    expect(initials).toContain("AS");
  });

  it("has an icon that fits its size, without a name", () => {
    const widths = (["small", "medium", "large"] as const).map(
      (size) =>
        avatar({ size })
          .toString()
          .match(/<svg width="(\d+)"/)?.[1]
    );
    expect(widths).toEqual(["12", "20", "32"]);
  });

  it("leaves initials and images as they were", () => {
    expect(avatar({ name: "Ari Smith" }).toString()).toBe(
      '<span class="klods-avatar klods-avatar--initials" role="img" aria-label="Ari Smith"><span aria-hidden="true">AS</span></span>'
    );
    const image = avatar({ src: "a.png", emoji: "🌱", name: "Ari Smith" }).toString();
    expect(image).toContain('alt="Ari Smith"');
    expect(image).not.toContain("🌱");
    expect(image).not.toContain('role="img"');
  });
});
