import { describe, expect, it, vi } from "vitest";

import { pagination } from "../src/index.js";

describe("pagination", () => {
  it("links to the pages before and after, with where you are between them", () => {
    const nav = pagination({ previous: "?page=1", next: "?page=3" }, "Page 2 of 5").render() as HTMLElement;
    expect(nav.tagName).toBe("NAV");
    expect(nav.getAttribute("aria-label")).toBe("Pages");
    expect([...nav.children].map((child) => child.textContent)).toEqual(["Previous", "Page 2 of 5", "Next"]);
    const [previous, next] = nav.querySelectorAll("a");
    expect([previous.getAttribute("href"), previous.getAttribute("rel")]).toEqual(["?page=1", "prev"]);
    expect([next.getAttribute("href"), next.getAttribute("rel")]).toEqual(["?page=3", "next"]);
  });

  it("leaves out a link on the first and last pages", () => {
    expect(pagination({ next: "?page=2" }, "Page 1 of 5").toString()).not.toContain("Previous");
    expect(pagination({ previous: "?page=4" }, "Page 5 of 5").toString()).not.toContain("Next");
  });

  it("takes other words, and a label of its own", () => {
    const html = pagination({
      next: "?page=2",
      nextLabel: "Older",
      "aria-label": "Diary pages",
      class: "mine",
    }).toString();
    expect(html).toContain(">Older</a>");
    expect(html).toContain('aria-label="Diary pages"');
    expect(html).toContain('class="klods-pagination mine"');
    expect(html).not.toContain("klods-pagination__current");
  });

  it("makes a button when there's a click to handle instead of a link", () => {
    const onClick = vi.fn();
    const nav = pagination({ next: { onClick, class: "mine" } }).render() as HTMLElement;
    const next = nav.querySelector("button")!;
    expect(next.type).toBe("button");
    expect(next.hasAttribute("rel")).toBe(false);
    expect(next.className).toContain("klods-pagination__next mine");
    next.click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
