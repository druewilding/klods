import type { KlodsAttrs, KlodsChild } from "../core.js";
import { classNames, el, KlodsNode, normalizeArgs } from "../core.js";
import { span } from "../html.js";

/**
 * A strip along the bottom of an app, with `statusBarItem`s in a row: what's
 * happening, and short facts such as the branch or the line you're on.
 */
export function statusBar(): KlodsNode;
export function statusBar(children: KlodsChild | KlodsChild[]): KlodsNode;
export function statusBar(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function statusBar(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [{ class: extraClass, ...rest }, children] = normalizeArgs<KlodsAttrs>(a, b);
  return el(
    "div",
    { ...rest, class: classNames(["klods-status-bar", classNames(extraClass as KlodsAttrs["class"])]) },
    children
  );
}

export type StatusBarItemProps = {
  /** An icon or a `spinner()` before the text. */
  icon?: KlodsChild;
  /** Makes the item a button, for something you can click, like opening a list of what happened. */
  button?: boolean;
  /** Takes up the room that's left, so the items after it go to the end. */
  grow?: boolean;
};

/**
 * A bit of text in a status bar, with an icon before it if you like. Text
 * that doesn't fit ends in an ellipsis, so put the whole of it in `title`
 * too. With `button: true` it's a button.
 */
export function statusBarItem(children: KlodsChild | KlodsChild[]): KlodsNode;
export function statusBarItem(
  props: (StatusBarItemProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function statusBarItem(
  a?: (StatusBarItemProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [{ icon, button, grow, class: extraClass, ...rest }, children] = normalizeArgs<StatusBarItemProps & KlodsAttrs>(
    a,
    b
  );
  return el(
    button ? "button" : "span",
    {
      ...(button ? { type: "button" } : {}),
      ...rest,
      class: classNames([
        "klods-status-bar__item",
        button ? "klods-status-bar__item--button" : "",
        grow ? "klods-status-bar__item--grow" : "",
        classNames(extraClass as KlodsAttrs["class"]),
      ]),
    },
    [
      icon == null ? null : span({ class: "klods-status-bar__icon" }, icon),
      span({ class: "klods-status-bar__text" }, children),
    ]
  );
}
