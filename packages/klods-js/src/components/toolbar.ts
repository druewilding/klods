import type { KlodsAttrs, KlodsChild } from "../core.js";
import { classNames, el, KlodsNode, normalizeArgs } from "../core.js";
import { span } from "../html.js";
import { chevDownIcon } from "../icons.js";
import { button } from "./button.js";
import type { MenuEntry } from "./menu.js";
import { showMenu } from "./menu.js";

// ← and → move between the buttons, and Home and End go to the first and last
function moveFocus(event: KeyboardEvent) {
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };
  const step = steps[event.key];
  const bar = event.currentTarget;
  if (step === undefined || !(bar instanceof HTMLElement)) return;
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (at === -1) return;
  event.preventDefault();
  const next = Math.abs(step) === Infinity ? (step < 0 ? 0 : buttons.length - 1) : at + step;
  buttons[(next + buttons.length) % buttons.length]?.focus();
}

/**
 * A row of `toolbarButton`s, in `toolbarGroup`s. Give it an `aria-label`,
 * such as "Actions". ← and → move between its buttons.
 */
export function toolbar(): KlodsNode;
export function toolbar(children: KlodsChild | KlodsChild[]): KlodsNode;
export function toolbar(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function toolbar(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [{ class: extraClass, ...rest }, children] = normalizeArgs<KlodsAttrs>(a, b);
  return el(
    "div",
    {
      role: "toolbar",
      onKeyDown: moveFocus,
      ...rest,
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
 * `title` if it needs one.
 */
export function toolbarButton(props: ToolbarButtonProps & KlodsAttrs): KlodsNode {
  const { icon, label, count = 0, countLabel, menu, menuLabel, class: extraClass, ...rest } = props;
  const main = button(
    {
      variant: "ghost",
      onContextMenu: menu && !rest.disabled ? (event: MouseEvent) => showMenu(event, menu) : undefined,
      ...rest,
      class: classNames(["klods-toolbar__button", classNames(extraClass as KlodsAttrs["class"])]),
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
  return el("div", { class: "klods-toolbar__split" }, [
    main,
    button(
      {
        variant: "ghost",
        class: "klods-toolbar__more",
        "aria-label": menuLabel ?? `${label} options`,
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        disabled: rest.disabled,
        onClick: (event: MouseEvent) => showMenu(event, menu),
      },
      chevDownIcon({ size: "small" })
    ),
  ]);
}
