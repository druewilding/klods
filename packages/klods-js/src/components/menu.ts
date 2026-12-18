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

// Puts a menu at x, y, or at altX if it would go off the right, and always
// inside the window
function place(menuEl: HTMLElement, x: number, y: number, altX = x) {
  const { innerWidth, innerHeight } = window;
  const { width, height } = menuEl.getBoundingClientRect();
  const left = x + width > innerWidth - 4 ? altX : x;
  menuEl.style.left = `${Math.max(4, Math.min(left, innerWidth - width - 4))}px`;
  menuEl.style.top = `${Math.max(4, Math.min(y, innerHeight - height - 4))}px`;
}

const entries = (menuEl: HTMLElement) => [
  ...menuEl.querySelectorAll<HTMLButtonElement>(":scope > .klods-menu__item:not(:disabled)"),
];

/**
 * Opens a menu of `items`: at the click for a right-click (`contextmenu`), or
 * under the element that opened it for any other event, such as a button's
 * click. It stays inside the window. ↑ and ↓ move through the items, Escape
 * closes it, and so does a click outside it, scrolling the page, resizing the
 * window or the window losing focus. The focus then goes back to where it
 * was. Only one menu is open at a time.
 */
export function showMenu(event: Event, items: MenuEntry[]): void {
  event.preventDefault();
  closeOpenMenu?.();
  // Where the focus goes back to when the menu closes
  const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  // The open menus, the first one and then each submenu
  const panels: { el: HTMLElement; opener: HTMLButtonElement | null }[] = [];
  const submenus = new WeakMap<HTMLButtonElement, MenuEntry[]>();

  function closeFrom(level: number) {
    while (panels.length > level) {
      const { el: panel, opener } = panels.pop()!;
      panel.remove();
      opener?.classList.remove("klods-menu__item--open");
    }
  }

  function openPanel(list: MenuEntry[], level: number, opener: HTMLButtonElement | null) {
    closeFrom(level);
    const panel = menu(
      { class: "klods-menu--floating" },
      list.map((item) =>
        item === "-"
          ? menuSeparator()
          : menuItem(
              { shortcut: item.shortcut, submenu: Boolean(item.items), disabled: item.disabled || undefined },
              item.label
            )
      )
    ).render(document.body);
    const buttons = [...panel.querySelectorAll<HTMLButtonElement>(".klods-menu__item")];
    list
      .filter((item) => item !== "-")
      .forEach((item, i) => {
        const b = buttons[i]!;
        b.addEventListener("pointerenter", () => {
          if (b.disabled) return;
          b.focus();
          if (item.items) openSub(b, level);
          else closeFrom(level + 1);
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
      const width = panel.getBoundingClientRect().width;
      place(panel, rect.right + 2, rect.top - 4, rect.left - width - 2);
      opener.classList.add("klods-menu__item--open");
    }
    if (focus) entries(panels[level + 1]!.el)[0]?.focus();
  }

  const root = openPanel(items, 0, null);
  // Under the element that opened it, or where the right-click was
  const target = event.currentTarget instanceof Element ? event.currentTarget : null;
  if (event.type === "contextmenu" || !target) {
    const { clientX = 0, clientY = 0 } = event as MouseEvent;
    place(root, clientX, clientY);
  } else {
    const rect = target.getBoundingClientRect();
    place(root, rect.left, rect.bottom + 4);
  }
  entries(root)[0]?.focus();

  const levelOf = (node: EventTarget | null) =>
    panels.findIndex((panel) => node instanceof Node && panel.el.contains(node));

  function onKey(keyEvent: KeyboardEvent) {
    const level = Math.max(0, levelOf(document.activeElement));
    const { key } = keyEvent;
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
    // Without scrolling back to it, if the page was scrolled
    if (focusInMenu) returnFocus?.focus({ preventScroll: true });
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("resize", close);
    window.removeEventListener("blur", close);
    closeOpenMenu = null;
  }

  document.addEventListener("keydown", onKey, true);
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", close);
  window.addEventListener("blur", close);
  closeOpenMenu = close;
}
