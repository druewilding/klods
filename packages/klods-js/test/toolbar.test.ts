import { afterEach, describe, expect, it, vi } from "vitest";

import { downloadIcon, toolbar, toolbarButton, toolbarGroup } from "../src/index.js";

const pull = (props: Partial<Parameters<typeof toolbarButton>[0]> = {}) =>
  toolbarButton({ icon: downloadIcon(), label: "Pull", ...props });

describe("toolbar builders", () => {
  it("renders a toolbar with a group", () => {
    expect(toolbar({ "aria-label": "Actions" }, toolbarGroup("x")).toString()).toBe(
      '<div role="toolbar" aria-label="Actions" class="klods-toolbar"><div class="klods-toolbar__group">x</div></div>'
    );
  });

  it("renders a ghost button with the label under the icon", () => {
    const html = pull({ title: "Pull from origin" }).toString();
    expect(html).toMatch(/^<button [^>]*class="klods-button klods-button--ghost klods-toolbar__button"/);
    expect(html).toContain('title="Pull from origin"');
    expect(html).toContain('<span class="klods-toolbar__icon"><span aria-hidden="true" class="klods-icon">');
    expect(html).toContain('<span class="klods-toolbar__label">Pull</span>');
    expect(html).not.toContain("klods-toolbar__count");
  });

  it("shows a count, and tells screen readers what it counts", () => {
    const html = pull({ count: 3, countLabel: "3 to pull" }).toString();
    expect(html).toContain('<span class="klods-toolbar__count" aria-hidden="true">3</span>');
    expect(html).toContain('<span class="klods-sr-only"> (3 to pull)</span>');
  });

  it('shows a count over 99 as "99+", and screen readers hear the number', () => {
    const html = pull({ count: 120 }).toString();
    expect(html).toContain('aria-hidden="true">99+</span>');
    expect(html).toContain('<span class="klods-sr-only"> (120)</span>');
  });

  it("can be disabled", () => {
    expect(pull({ disabled: true }).toString()).toMatch(/^<button [^>]*disabled/);
  });

  it("adds a ▾ for a menu, named after the button", () => {
    const html = pull({ menu: [{ label: "Pull with rebase" }] }).toString();
    expect(html).toMatch(/^<div class="klods-toolbar__split"><button [^>]*klods-toolbar__button/);
    expect(html).toContain('aria-label="Pull options" aria-haspopup="menu" aria-expanded="false"');
    expect(pull({ menu: [], menuLabel: "More ways to pull" }).toString()).toContain('aria-label="More ways to pull"');
  });

  it("disables the ▾ with the button", () => {
    const html = pull({ menu: [], disabled: true }).toString();
    expect(html.match(/ disabled/g)).toHaveLength(2);
  });
});

describe("toolbar behavior", () => {
  afterEach(() => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    document.body.replaceChildren();
  });

  const items = [{ label: "Pull with rebase", run: () => {} }];
  const openMenus = () => document.querySelectorAll(".klods-menu--floating");

  it("opens the menu from the ▾", () => {
    const onClick = vi.fn();
    const split = pull({ menu: items, onClick }).render(document.body);
    split.querySelector<HTMLButtonElement>(".klods-toolbar__more")!.click();
    expect(openMenus()).toHaveLength(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("opens the menu on a right-click of the button", () => {
    const split = pull({ menu: items }).render(document.body);
    const main = split.querySelector(".klods-toolbar__button")!;
    main.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(openMenus()).toHaveLength(1);
  });

  it("doesn't open the menu on a right-click when disabled", () => {
    const split = pull({ menu: items, disabled: true }).render(document.body);
    split.querySelector(".klods-toolbar__button")!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
    expect(openMenus()).toHaveLength(0);
  });

  it("moves between enabled buttons with the arrow keys, Home and End", () => {
    const bar = toolbar([
      toolbarGroup([pull({ label: "A" }), pull({ label: "B", disabled: true })]),
      toolbarGroup([pull({ label: "C", menu: items })]),
    ]).render(document.body);
    const [a, c, more] = [...bar.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const press = (key: string) =>
      document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

    a!.focus();
    press("ArrowRight");
    expect(document.activeElement).toBe(c);
    press("ArrowRight");
    expect(document.activeElement).toBe(more);
    press("ArrowRight");
    expect(document.activeElement).toBe(a);
    press("ArrowLeft");
    expect(document.activeElement).toBe(more);
    press("Home");
    expect(document.activeElement).toBe(a);
    press("End");
    expect(document.activeElement).toBe(more);
  });
});
