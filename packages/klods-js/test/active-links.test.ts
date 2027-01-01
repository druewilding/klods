import { describe, expect, it } from "vitest";

import { navLink, tocLink } from "../src/index.js";

describe.each([
  ["navLink", navLink],
  ["tocLink", tocLink],
])("%s", (_, link) => {
  it("says it's the current page when it's active", () => {
    expect(link({ href: "/about", active: true }, "About").toString()).toContain('aria-current="page"');
  });

  it("says it's the current location when it's a section of the page", () => {
    expect(link({ href: "#install", active: true }, "Install").toString()).toContain('aria-current="location"');
  });

  it("says nothing when it isn't active", () => {
    expect(link({ href: "/about" }, "About").toString()).not.toContain("aria-current");
    expect(link({ href: "/about", active: false }, "About").toString()).not.toContain("aria-current");
    expect(link("About").toString()).not.toContain("aria-current");
  });

  it("lets you choose your own aria-current", () => {
    const html = link({ href: "#", active: true, "aria-current": "true" }, "About").toString();
    expect(html).toContain('aria-current="true"');
    expect(html).not.toContain("page");
  });
});
