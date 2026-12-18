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

  it("closes with Tab", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    key("Tab");
    expect(open()).toHaveLength(0);
  });

  it("leaves keys pressed elsewhere on the page alone", () => {
    rightClick([{ label: "Copy", run: () => {} }]);
    const input = document.createElement("input");
    document.body.append(input);
    input.focus();
    const arrow = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    input.dispatchEvent(arrow);
    expect(arrow.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it("closes the open submenu when you point at a disabled item", () => {
    rightClick([
      { label: "Share", items: [{ label: "Email", run: () => {} }] },
      { label: "Paste", disabled: true },
    ]);
    const [share, paste] = items(open()[0]);
    share.dispatchEvent(new PointerEvent("pointerenter"));
    expect(open()).toHaveLength(2);
    paste!.dispatchEvent(new PointerEvent("pointerenter"));
    expect(open()).toHaveLength(1);
    expect(share.classList).not.toContain("klods-menu__item--open");
  });

  it("tells screen readers which menus are open, and names each submenu", () => {
    rightClick([{ label: "Share", items: [{ label: "Email", run: () => {} }] }]);
    const share = items(open()[0])[0];
    expect(share.getAttribute("aria-expanded")).toBe("false");
    key("ArrowRight");
    expect(share.getAttribute("aria-expanded")).toBe("true");
    expect(open()[1]!.getAttribute("aria-label")).toBe("Share");
    key("ArrowLeft");
    expect(share.getAttribute("aria-expanded")).toBe("false");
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

describe("showMenu from a button", () => {
  const items: MenuEntry[] = [{ label: "Archive", run: () => {} }];
  const open = () => document.querySelectorAll(".klods-menu");

  function actionsButton(parent: HTMLElement = document.body) {
    const b = document.createElement("button");
    b.textContent = "Actions";
    b.addEventListener("click", (event) => showMenu(event, items));
    parent.append(b);
    return b;
  }

  afterEach(() => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it("closes when the button is clicked again", () => {
    const b = actionsButton();
    b.click();
    expect(open()).toHaveLength(1);
    b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    b.click();
    expect(open()).toHaveLength(0);
  });

  it("marks the button expanded while its menu is open, and names the menu after it", () => {
    const b = actionsButton();
    b.click();
    expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(open()[0]!.getAttribute("aria-label")).toBe("Actions");
    b.click();
    expect(b.getAttribute("aria-expanded")).toBe("false");
  });

  it("opens inside an open dialog, which makes the rest of the page unusable", () => {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("open", "");
    document.body.append(dialog);
    actionsButton(dialog).click();
    expect(open()[0]!.parentElement).toBe(dialog);
  });

  it("opens above the button when there's no room below", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return this.classList.contains("klods-menu")
        ? new DOMRect(0, 0, 200, 100)
        : new DOMRect(10, window.innerHeight - 40, 80, 30);
    });
    actionsButton().click();
    const menuEl = open()[0] as HTMLElement;
    expect(menuEl.style.top).toBe(`${window.innerHeight - 40 - 100 - 4}px`);
    expect(menuEl.style.left).toBe("10px");
  });

  it("lines up with the button's right edge when there's no room to the right", () => {
    const right = window.innerWidth - 20;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return this.classList.contains("klods-menu") ? new DOMRect(0, 0, 200, 100) : new DOMRect(right - 30, 10, 30, 30);
    });
    actionsButton().click();
    expect((open()[0] as HTMLElement).style.left).toBe(`${right - 200}px`);
  });
});
