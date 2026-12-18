import type { KlodsAttrs, KlodsChild } from "../core.js";
import { builder, classNames, el, KlodsNode, normalizeArgs } from "../core.js";
import { span } from "../html.js";

// ── Builders ────────────────────────────────────────────────────────────

const menuBase = builder({ tag: "div", base: "klods-menu" });

/**
 * A list of actions: `menuItem`s, with `menuSeparator`s between groups. To
 * open one at a right-click or under a button, use `showMenu()`.
 */
export function menu(): KlodsNode;
export function menu(children: KlodsChild | KlodsChild[]): KlodsNode;
export function menu(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function menu(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [props, children] = normalizeArgs<KlodsAttrs>(a, b);
  return menuBase({ role: "menu", ...props }, children);
}

export type MenuItemProps = {
  /** A keyboard shortcut to show beside the label, like "⌘C". It only shows it: you set up the shortcut yourself. */
  shortcut?: string;
  /** Shows an arrow, for an item that opens a menu of its own. */
  submenu?: boolean;
};

/** One action in a menu. Pass `disabled: true` for one that can't be used now. */
export function menuItem(children: KlodsChild | KlodsChild[]): KlodsNode;
export function menuItem(props: (MenuItemProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function menuItem(
  a?: (MenuItemProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [{ shortcut, submenu, class: extraClass, ...rest }, children] = normalizeArgs<MenuItemProps & KlodsAttrs>(a, b);
  return el(
    "button",
    {
      type: "button",
      role: "menuitem",
      "aria-haspopup": submenu ? "menu" : undefined,
      "aria-expanded": submenu ? "false" : undefined,
      ...rest,
      class: classNames(["klods-menu__item", classNames(extraClass as KlodsAttrs["class"])]),
    },
    [
      span({ class: "klods-menu__label" }, children),
      shortcut ? span({ class: "klods-menu__shortcut" }, shortcut) : null,
      submenu ? span({ class: "klods-menu__arrow", "aria-hidden": "true" }, "›") : null,
    ]
  );
}

/** A line between groups of items. */
export function menuSeparator(props?: KlodsAttrs | null): KlodsNode {
  return el("div", {
    role: "separator",
    ...props,
    class: classNames(["klods-menu__separator", classNames(props?.class)]),
  });
}

// ── showMenu ────────────────────────────────────────────────────────────

/** An item for `showMenu()`, or "-" for a line between groups. */
export type MenuEntry =
  | "-"
  | {
      label: KlodsChild | KlodsChild[];
      /** What the item does. The menu closes first. */
      run?: () => void;
      disabled?: boolean;
      shortcut?: string;
      /** A submenu, instead of `run`. It opens on hover, a click, → or ↩, and ← or Escape goes back. */
      items?: MenuEntry[];
    };

let closeOpenMenu: (() => void) | null = null;
// The element whose click opened the menu that's open, so a second click closes it
let openMenuTrigger: Element | null = null;

// How far a menu keeps from the window's edges, its button, and the item that
// opened it, in pixels
const EDGE = 4;
const BUTTON_GAP = 4;
const SUBMENU_GAP = 2;

// Puts a menu at x, y, and always inside the window. If it would go off the
// right it goes at altX, and if it would go off the bottom, at altY.
function place(menuEl: HTMLElement, x: number, y: number, altX = x, altY = y) {
  const { innerWidth, innerHeight } = window;
  const { width, height } = menuEl.getBoundingClientRect();
  const left = x + width > innerWidth - EDGE ? altX : x;
  const top = y + height > innerHeight - EDGE ? altY : y;
  menuEl.style.left = `${Math.max(EDGE, Math.min(left, innerWidth - width - EDGE))}px`;
  menuEl.style.top = `${Math.max(EDGE, Math.min(top, innerHeight - height - EDGE))}px`;
}

// An element's name for screen readers: its aria-label, or else its text. A
// button with only an icon, like a toolbar's ▾, has just the aria-label.
const nameOf = (node: Element | null | undefined) =>
  (node?.getAttribute("aria-label") ?? node?.textContent)?.trim() || undefined;

const entries = (menuEl: HTMLElement) => [
  ...menuEl.querySelectorAll<HTMLButtonElement>(":scope > .klods-menu__item:not(:disabled)"),
];

/**
 * Opens a menu of `items`: at the click for a right-click (`contextmenu`), or
 * under the element that opened it for any other event, such as a button's
 * click, and above it if there's no room below. Without room to the right,
 * it lines up with the element's right edge instead. It stays inside the
 * window, and shows above everything else, open dialogs too. ↑ and ↓ move
 * through the items, and Escape or Tab closes it, as do a click outside it,
 * clicking the button that opened it again, scrolling the page, resizing the
 * window or the window losing focus. The focus then goes back to where it
 * was. Only one menu is open at a time.
 */
export function showMenu(event: Event, items: MenuEntry[]): void {
  event.preventDefault();
  const origin = event.currentTarget instanceof Element ? event.currentTarget : null;
  const trigger = event.type === "contextmenu" ? null : origin;
  // A second click on the button that opened the menu closes it
  if (closeOpenMenu && trigger && trigger === openMenuTrigger) {
    closeOpenMenu();
    return;
  }
  closeOpenMenu?.();
  // Where the focus goes back to when the menu closes
  const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  // Inside an open dialog, the rest of the page can't be used, so the menu
  // goes in the dialog
  const clicked = origin ?? (event.target instanceof Element ? event.target : null);
  const host = clicked?.closest("dialog[open]") ?? document.body;
  // The menu is named after the element that opened it, or the button that was
  // right-clicked, like a toolbar button with a menu
  const namedAfter = trigger ?? (origin?.matches("button") ? origin : null);

  // The open menus, the first one and then each submenu
  const panels: { el: HTMLElement; opener: HTMLButtonElement | null }[] = [];
  const submenus = new WeakMap<HTMLButtonElement, MenuEntry[]>();

  function closeFrom(level: number) {
    while (panels.length > level) {
      const { el: panel, opener } = panels.pop()!;
      panel.remove();
      opener?.classList.remove("klods-menu__item--open");
      opener?.setAttribute("aria-expanded", "false");
    }
  }

  function openPanel(list: MenuEntry[], level: number, opener: HTMLButtonElement | null) {
    closeFrom(level);
    // Named after the item or button that opened it, for screen readers
    const name = nameOf(opener?.querySelector(".klods-menu__label") ?? namedAfter);
    const panel = menu(
      // A popover, so it shows in the top layer, above everything else
      { class: "klods-menu--floating", popover: "manual", "aria-label": name },
      list.map((item) =>
        item === "-"
          ? menuSeparator()
          : menuItem(
              { shortcut: item.shortcut, submenu: Boolean(item.items), disabled: item.disabled || undefined },
              item.label
            )
      )
    ).render(host);
    panel.showPopover?.();
    const buttons = [...panel.querySelectorAll<HTMLButtonElement>(".klods-menu__item")];
    list
      .filter((item) => item !== "-")
      .forEach((item, i) => {
        const b = buttons[i]!;
        b.addEventListener("pointerenter", () => {
          // Pointing at another item closes the submenu that's open, even
          // when that item is disabled
          if (b.disabled || !item.items) closeFrom(level + 1);
          if (b.disabled) return;
          b.focus();
          if (item.items) openSub(b, level);
        });
        if (item.items) {
          submenus.set(b, item.items);
          b.addEventListener("click", () => openSub(b, level, true));
        } else {
          b.addEventListener("click", () => {
            close();
            item.run?.();
          });
        }
      });
    panels[level] = { el: panel, opener };
    return panel;
  }

  function openSub(opener: HTMLButtonElement, level: number, focus = false) {
    if (panels[level + 1]?.opener !== opener) {
      const panel = openPanel(submenus.get(opener)!, level + 1, opener);
      const rect = opener.getBoundingClientRect();
      const { width, height } = panel.getBoundingClientRect();
      place(
        panel,
        rect.right + SUBMENU_GAP,
        rect.top - EDGE,
        rect.left - width - SUBMENU_GAP,
        rect.bottom + EDGE - height
      );
      opener.classList.add("klods-menu__item--open");
      opener.setAttribute("aria-expanded", "true");
    }
    if (focus) entries(panels[level + 1]!.el)[0]?.focus();
  }

  const root = openPanel(items, 0, null);
  const { width, height } = root.getBoundingClientRect();
  // Under the element that opened it, or where the right-click was. Without
  // room to the right, its right edge lines up with the element's.
  if (trigger) {
    const rect = trigger.getBoundingClientRect();
    place(root, rect.left, rect.bottom + BUTTON_GAP, rect.right - width, rect.top - height - BUTTON_GAP);
    trigger.setAttribute("aria-expanded", "true");
  } else {
    const { clientX = 0, clientY = 0 } = event as MouseEvent;
    place(root, clientX, clientY, clientX, clientY - height);
  }
  entries(root)[0]?.focus();

  const levelOf = (node: EventTarget | null) =>
    panels.findIndex((panel) => node instanceof Node && panel.el.contains(node));

  function onKey(keyEvent: KeyboardEvent) {
    const { key } = keyEvent;
    const level = levelOf(document.activeElement);
    // Tab leaves the menu, so it closes, and the focus moves on from where it was
    if (key === "Tab") return close();
    // Keys pressed anywhere else on the page are theirs, apart from Escape
    if (level === -1) {
      if (key === "Escape") close();
      return;
    }
    if (!["Escape", "ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(key)) return;
    keyEvent.preventDefault();
    keyEvent.stopPropagation();
    const active = document.activeElement as HTMLButtonElement;
    if (key === "Escape" || key === "ArrowLeft") {
      if (level === 0) {
        if (key === "Escape") close();
        return;
      }
      const { opener } = panels[level]!;
      closeFrom(level);
      opener?.focus();
    } else if (key === "ArrowRight") {
      if (submenus.has(active)) openSub(active, level, true);
    } else {
      const all = entries(panels[level]!.el);
      const step = key === "ArrowDown" ? 1 : -1;
      all[(all.indexOf(active) + step + all.length) % all.length]?.focus();
    }
  }
  function onPointer(pointerEvent: PointerEvent) {
    // A click on the button that opened it is left to its click, which closes it
    if (trigger && pointerEvent.target instanceof Node && trigger.contains(pointerEvent.target)) return;
    if (levelOf(pointerEvent.target) === -1) close();
  }
  // The menu stays where it is in the window, so when the page moves under
  // it, it closes. Scrolling inside the menu doesn't count.
  function onScroll(scrollEvent: Event) {
    if (levelOf(scrollEvent.target) === -1) close();
  }
  function close() {
    const focusInMenu = levelOf(document.activeElement) !== -1;
    closeFrom(0);
    trigger?.setAttribute("aria-expanded", "false");
    // Without scrolling back to it, if the page was scrolled
    if (focusInMenu) returnFocus?.focus({ preventScroll: true });
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", close);
    window.removeEventListener("blur", close);
    closeOpenMenu = null;
    openMenuTrigger = null;
  }

  document.addEventListener("keydown", onKey, true);
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", close);
  window.addEventListener("blur", close);
  closeOpenMenu = close;
  openMenuTrigger = trigger;
}
