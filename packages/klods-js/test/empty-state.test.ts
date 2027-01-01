import { describe, expect, it } from "vitest";

import { button, emptyState, h2, searchIcon } from "../src/index.js";

describe("emptyState", () => {
  it("only has the parts it's given", () => {
    expect(emptyState("Nothing here yet.").toString()).toBe(
      '<div class="klods-empty-state"><div class="klods-empty-state__body"><div class="klods-empty-state__text">Nothing here yet.</div></div></div>'
    );
  });

  it("puts the picture first, then the heading, the words and the actions", () => {
    const html = emptyState(
      { picture: "🧶", heading: h2("No projects yet"), actions: button("Add one") },
      "Hello"
    ).toString();
    const order = ["🧶", "<h2>No projects yet</h2>", "Hello", "Add one"].map((words) => html.indexOf(words));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("hides an emoji from screen readers, but leaves other pictures to say what they are", () => {
    expect(emptyState({ picture: "🧶" }).toString()).toContain('aria-hidden="true">🧶');
    const html = emptyState({ picture: searchIcon({ label: "Search" }) }).toString();
    expect(html).toContain('aria-label="Search"');
    expect(html).not.toContain("klods-empty-state__emoji");
  });

  it("can be small, and takes other attributes", () => {
    const html = emptyState({ size: "small", class: "mine", role: "status" }, "All done").toString();
    expect(html).toContain('class="klods-empty-state klods-empty-state--small mine"');
    expect(html).toContain('role="status"');
  });
});
