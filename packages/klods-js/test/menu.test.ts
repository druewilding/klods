import { afterEach, describe, expect, it, vi } from "vitest";

import type { MenuEntry } from "../src/index.js";
import { menu, menuItem, menuSeparator, showMenu } from "../src/index.js";

describe("menu builders", () => {
  it("renders a menu", () => {
    expect(menu(menuItem("Copy")).toString()).toBe(
      '<div role="menu" class="klods-menu"><button type="button" role="menuitem" class="klods-menu__item"><span class="klods-menu__label">Copy</span></button></div>'
    );
  });

  it("shows a shortcut", () => {
    expect(menuItem({ shortcut: "⌘C" }, "Copy").toString()).toContain(
      '<span class="klods-menu__label">Copy</span><span class="klods-menu__shortcut">⌘C</span>'
    );
  });

  it("marks an item that opens a submenu", () => {
    const html = menuItem({ submenu: true }, "Share").toString();
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('<span class="klods-menu__arrow" aria-hidden="true">›</span>');
  });

  it("can be disabled", () => {
    expect(menuItem({ disabled: true }, "Paste").toString()).toContain("disabled");
  });

  it("renders a separator", () => {
    expect(menuSeparator().toString()).toBe('<div role="separator" class="klods-menu__separator"></div>');
  });
});

describe("showMenu", () => {
  const open = () => [...document.querySelectorAll<HTMLElement>(".klods-menu")] as [HTMLElement, ...HTMLElement[]];
  const items = (panel?: HTMLElement) =>
    [...panel!.querySelectorAll<HTMLButtonElement>(".klods-menu__item")] as [HTMLButtonElement, ...HTMLButtonElement[]];
  const key = (k: string) => document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
  const rightClick = (entries: MenuEntry[]) =>
    showMenu(new MouseEvent("contextmenu", { clientX: 10, clientY: 20, cancelable: true }), entries);

  afterEach(() => {
    key("Escape");
    key("Escape");
    document.body.replaceChildren();
  });

  it("opens a floating menu and focuses its first item", () => {
    rightClick([{ label: "Copy", run: () => {} }, "-", { label: "Paste", run: () => {} }]);
    const [panel] = open();
    expect(panel.classList).toContain("klods-menu--floating");
    expect(panel.querySelector(".klods-menu__separator")).not.toBeNull();
    expect(document.activeElement).toBe(items(panel)[0]);
  });

  it("runs an item and closes", () => {
    const run = vi.fn();
    rightClick([{ label: "Copy", run }]);
    items(open()[0])[0].click();
    expect(run).toHaveBeenCalledOnce();
    expect(open()).toHaveLength(0);
  });

  it("moves with the arrow keys, skipping disabled items and wrapping round", () => {
    rightClick([
      { label: "A", run: () => {} },
      { label: "B", disabled: true, run: () => {} },
      { label: "C", run: () => {} },
    ]);
    const [a, , c] = items(open()[0]);
    key("ArrowDown");
    expect(document.activeElement).toBe(c);
    key("ArrowDown");
    expect(document.activeElement).toBe(a);
    key("ArrowUp");
    expect(document.activeElement).toBe(c);
  });

  it("opens a submenu with → and goes back with ←", () => {
    rightClick([{ label: "Share", items: [{ label: "Email", run: () => {} }] }]);
    const share = items(open()[0])[0];
    key("ArrowRight");
    expect(open()).toHaveLength(2);
    expect(share.classList).toContain("klods-menu__item--open");
    expect(document.activeElement).toBe(items(open()[1])[0]);
    key("ArrowLeft");
    expect(open()).toHaveLength(1);
    expect(document.activeElement).toBe(share);
  });

  it("closes with Escape and gives the focus back", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    rightClick([{ label: "Copy", run: () => {} }]);
    key("Escape");
    expect(open()).toHaveLength(0);
    expect(document.activeElement).toBe(opener);
  });

  it("closes on a click outside", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(open()).toHaveLength(0);
  });

  it("closes when the page scrolls, but not when the menu does", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    open()[0].dispatchEvent(new Event("scroll"));
    expect(open()).toHaveLength(1);
    document.dispatchEvent(new Event("scroll"));
    expect(open()).toHaveLength(0);
  });

  it("closes when the window is resized", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    window.dispatchEvent(new Event("resize"));
    expect(open()).toHaveLength(0);
  });

  it("keeps only one menu open", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    rightClick([{ label: "Paste", run: () => {} }]);
    expect(open()).toHaveLength(1);
  });

  it("opens at the right-click", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    expect(open()[0].style.left).toBe("10px");
    expect(open()[0].style.top).toBe("20px");
  });
});
