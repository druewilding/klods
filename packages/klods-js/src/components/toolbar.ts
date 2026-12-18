import type { KlodsAttrs, KlodsChild } from "../core.js";
import { classNames, el, KlodsNode, normalizeArgs } from "../core.js";
import { span } from "../html.js";
import { chevDownIcon } from "../icons.js";
import { button } from "./button.js";
import type { MenuEntry } from "./menu.js";
import { showMenu } from "./menu.js";

type Handler = (event: Event) => void;

// Your own handler for an event the toolbar handles too runs first
function both(theirs: unknown, ours: Handler): Handler {
  return typeof theirs === "function"
    ? (event) => {
        (theirs as Handler)(event);
        ours(event);
      }
    : ours;
}

// ← and → move between the buttons, the other way around in a right-to-left
// page, and Home and End go to the first and last
function moveFocus(event: Event) {
  const { key } = event as KeyboardEvent;
  const bar = event.currentTarget;
  if (!(bar instanceof HTMLElement)) return;
  const back = getComputedStyle(bar).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
  const forward = back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (at === -1) return;
  const next = { [back]: at - 1, [forward]: at + 1, Home: 0, End: buttons.length - 1 }[key];
  if (next === undefined) return;
  event.preventDefault();
  buttons[(next + buttons.length) % buttons.length]?.focus();
}

// The toolbar is one stop for Tab, at the button you were last on, and the
// arrow keys move between its buttons
function keepOneTabStop(event: Event) {
  const bar = event.currentTarget;
  const focused = event.target;
  if (!(bar instanceof HTMLElement) || !(focused instanceof HTMLButtonElement)) return;
  for (const b of bar.querySelectorAll("button")) b.tabIndex = b === focused ? 0 : -1;
}

// The buttons among a toolbar's children, as they're built
function buttonsIn(children: KlodsChild | KlodsChild[]): KlodsNode[] {
  if (Array.isArray(children)) return children.flatMap(buttonsIn);
  if (!(children instanceof KlodsNode)) return [];
  return children.tag === "button" ? [children] : buttonsIn(children.children);
}

/**
 * A row of `toolbarButton`s, in `toolbarGroup`s. Give it an `aria-label`,
 * such as "Actions". It's one stop for Tab, and ← and → move between its
 * buttons, with Home and End for the first and last.
 */
export function toolbar(): KlodsNode;
export function toolbar(children: KlodsChild | KlodsChild[]): KlodsNode;
export function toolbar(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function toolbar(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [{ class: extraClass, onKeyDown, onFocusIn, ...rest }, children] = normalizeArgs<KlodsAttrs>(a, b);
  // Only the first button that can be used starts as a stop for Tab
  const buttons = buttonsIn(children).filter((node) => node.attrs.tabindex === undefined);
  const first = buttons.find((node) => !node.attrs.disabled);
  for (const node of buttons) if (node !== first) node.attrs.tabindex = -1;
  return el(
    "div",
    {
      role: "toolbar",
      ...rest,
      onKeyDown: both(onKeyDown, moveFocus),
      onFocusIn: both(onFocusIn, keepOneTabStop),
      class: classNames(["klods-toolbar", classNames(extraClass as KlodsAttrs["class"])]),
    },
    children
  );
}

/** Buttons that go together, with a line between it and the group before. */
export function toolbarGroup(): KlodsNode;
export function toolbarGroup(children: KlodsChild | KlodsChild[]): KlodsNode;
export function toolbarGroup(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function toolbarGroup(
  a?: KlodsAttrs | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [{ class: extraClass, ...rest }, children] = normalizeArgs<KlodsAttrs>(a, b);
  return el(
    "div",
    { ...rest, class: classNames(["klods-toolbar__group", classNames(extraClass as KlodsAttrs["class"])]) },
    children
  );
}

export type ToolbarButtonProps = {
  /** An icon, like `downloadIcon()`. */
  icon: KlodsChild;
  /** A word or two, under the icon. */
  label: string;
  /** A number in the icon's corner, like how many commits there are to push. Over 99 shows as "99+", and 0 shows nothing. */
  count?: number;
  /** What the count is, for screen readers, like "3 to push". Without it they hear just the number. */
  countLabel?: string;
  /** More choices, in a menu that the ▾ beside the button opens, and that right-clicking the button opens too. */
  menu?: MenuEntry[];
  /** The ▾'s name, for screen readers. It's "Pull options" for a button labelled "Pull", unless you set it. */
  menuLabel?: string;
};

/**
 * An icon button with a short label under it. Put a longer description in
 * `title` if it needs one. With a `menu`, the button and its ▾ are wrapped
 * together, and `class`, `style` and `hidden` go on that wrapper, so they
 * apply to both. Everything else goes on the button.
 */
export function toolbarButton(props: ToolbarButtonProps & KlodsAttrs): KlodsNode {
  const { icon, label, count = 0, countLabel, menu, menuLabel, class: extraClass, ...rest } = props;
  const { style, hidden, onContextMenu, ...buttonProps } = rest;
  const openMenu = (event: Event) => showMenu(event, menu ?? []);
  const main = button(
    {
      variant: "ghost",
      ...(menu ? buttonProps : rest),
      onContextMenu: menu && !rest.disabled ? both(onContextMenu, openMenu) : onContextMenu,
      class: menu
        ? "klods-toolbar__button"
        : classNames(["klods-toolbar__button", classNames(extraClass as KlodsAttrs["class"])]),
    },
    [
      span({ class: "klods-toolbar__icon" }, [
        icon,
        count > 0 ? span({ class: "klods-toolbar__count", "aria-hidden": "true" }, count > 99 ? "99+" : count) : null,
      ]),
      span({ class: "klods-toolbar__label" }, label),
      count > 0 ? span({ class: "klods-sr-only" }, ` (${countLabel ?? count})`) : null,
    ]
  );
  if (!menu) return main;
  return el(
    "div",
    {
      style,
      hidden,
      class: classNames(["klods-toolbar__split", classNames(extraClass as KlodsAttrs["class"])]),
    },
    [
      main,
      button(
        {
          variant: "ghost",
          class: "klods-toolbar__more",
          "aria-label": menuLabel ?? `${label} options`,
          "aria-haspopup": "menu",
          "aria-expanded": "false",
          disabled: rest.disabled,
          onClick: openMenu,
          onKeyDown: openMenuFromKeys,
        },
        chevDownIcon({ size: "small" })
      ),
    ]
  );

  // ↓ opens the menu at its first item, and ↑ at its last, as for any menu button
  function openMenuFromKeys(event: Event) {
    const { key } = event as KeyboardEvent;
    if (key !== "ArrowDown" && key !== "ArrowUp") return;
    openMenu(event);
    if (key === "ArrowUp") {
      const panel = [...document.querySelectorAll(".klods-menu--floating")].at(-1);
      [...(panel?.querySelectorAll<HTMLButtonElement>(":scope > .klods-menu__item:not(:disabled)") ?? [])]
        .at(-1)
        ?.focus();
    }
  }
}
