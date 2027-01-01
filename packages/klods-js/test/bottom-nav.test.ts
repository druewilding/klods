import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { bottomNav, bottomNavItem, bottomNavMore, content, page, sidebar } from "../src/index.js";

describe("bottomNav", () => {
  it("is a nav with a name, which can be another one", () => {
    expect(bottomNav().toString()).toBe('<nav aria-label="Main pages" class="klods-bottom-nav"></nav>');
    expect(bottomNav({ "aria-label": "Hovedsider", class: "x" }).toString()).toBe(
      '<nav aria-label="Hovedsider" class="klods-bottom-nav x"></nav>'
    );
  });
});

describe("bottomNavItem", () => {
  it("is a link, with its icon above its label", () => {
    expect(bottomNavItem({ href: "/", icon: "🏠" }, "Home").toString()).toBe(
      '<a href="/" class="klods-bottom-nav__item"><span class="klods-bottom-nav__icon">🏠</span>' +
        '<span class="klods-bottom-nav__label">Home</span></a>'
    );
  });

  it("says when it's the page you're on", () => {
    const html = bottomNavItem({ href: "/", active: true }, "Home").toString();
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("klods-bottom-nav__item--active");
  });

  it("is a button without an href", () => {
    expect(bottomNavItem("New").toString()).toBe(
      '<button type="button" class="klods-bottom-nav__item"><span class="klods-bottom-nav__label">New</span></button>'
    );
  });
});

describe("bottomNavMore", () => {
  let more: HTMLElement;
  let pageEl: HTMLElement;
  const isOpen = () => pageEl.hasAttribute("data-sidebar-open");

  beforeEach(() => {
    pageEl = page({ sidebar: true }, [
      sidebar("Other pages"),
      content("Words"),
      bottomNav([bottomNavItem({ href: "#a" }, "A"), bottomNavMore()]),
    ]).render(document.body);
    more = pageEl.querySelector<HTMLElement>("button")!;
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("has words of its own, or yours", () => {
    expect(more.textContent).toBe("More");
    expect(more.getAttribute("aria-label")).toBe("More pages");
    const danish = bottomNavMore("Mere").render();
    expect(danish.textContent).toBe("Mere");
    expect(danish.hasAttribute("aria-label")).toBe(false);
  });

  it("is only the way to the page you're on, when active", () => {
    expect(bottomNavMore({ active: true }).toString()).toContain('aria-current="true"');
  });

  it("opens and closes the sidebar, and says so", () => {
    expect(more.getAttribute("aria-expanded")).toBe("false");
    more.click();
    expect(isOpen()).toBe(true);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    more.click();
    expect(isOpen()).toBe(false);
    expect(more.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes the sidebar when something else is clicked, or with Escape", () => {
    more.click();
    pageEl.click();
    expect(isOpen()).toBe(false);
    expect(more.getAttribute("aria-expanded")).toBe("false");

    more.click();
    more.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(isOpen()).toBe(false);
  });

  it("can do something else", () => {
    const onClick = vi.fn();
    bottomNavMore({ onClick }).render().click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});
