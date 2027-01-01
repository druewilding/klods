import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";
import { moreIcon } from "../icons.js";
import { toggleSidebar } from "../layout.js";
import { withAriaCurrent } from "./_utils.js";

/**
 * A few main pages along the bottom of a phone, within reach of a thumb. CSS
 * only shows it on narrow screens. Put it in `page`, after everything else, and
 * fill it with up to five `bottomNavItem`s, or four and a `bottomNavMore`.
 */
export function bottomNav(): KlodsNode;
export function bottomNav(children: KlodsChild | KlodsChild[]): KlodsNode;
export function bottomNav(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function bottomNav(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [{ class: extraClass, ...rest }, children] = normalizeArgs<KlodsAttrs>(a, b);
  return el(
    "nav",
    { "aria-label": "Main pages", ...rest, class: mergeClasses("klods-bottom-nav", extraClass as KlodsAttrs["class"]) },
    children
  );
}

export type BottomNavItemProps = {
  /** An icon, like `homeIcon()`. */
  icon?: KlodsChild;
  /** Makes it a link. Without one, it's a button. */
  href?: string;
  /** Marks the page you're on, for screen readers too. */
  active?: boolean;
};

/** A link in `bottomNav`, with an icon above a word or two. With an `onClick` and no `href`, it's a button. */
export function bottomNavItem(): KlodsNode;
export function bottomNavItem(children: KlodsChild | KlodsChild[]): KlodsNode;
export function bottomNavItem(
  props: (BottomNavItemProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function bottomNavItem(
  a?: (BottomNavItemProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<BottomNavItemProps & KlodsAttrs>(a, b);
  const { icon, active, class: extraClass, ...rest } = withAriaCurrent(props);
  const button = rest.href === undefined;
  return el(
    button ? "button" : "a",
    {
      ...(button ? { type: "button" } : {}),
      ...rest,
      class: mergeClasses(
        "klods-bottom-nav__item",
        active ? "klods-bottom-nav__item--active" : undefined,
        extraClass as KlodsAttrs["class"]
      ),
    },
    [
      icon !== undefined ? el("span", { class: "klods-bottom-nav__icon" }, icon) : undefined,
      el("span", { class: "klods-bottom-nav__label" }, children),
    ]
  );
}

/**
 * The last thing in `bottomNav`: a button that opens the sidebar, for all the
 * other pages. Make it `active` when the page you're on is only in there. For
 * another language, set the text and the `aria-label`, and start the label with
 * the same word.
 */
export function bottomNavMore(): KlodsNode;
export function bottomNavMore(children: KlodsChild | KlodsChild[]): KlodsNode;
export function bottomNavMore(
  props: (BottomNavItemProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function bottomNavMore(
  a?: (BottomNavItemProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<BottomNavItemProps & KlodsAttrs>(a, b);
  const text = children ?? "More";
  return bottomNavItem(
    {
      icon: moreIcon(),
      "aria-label": children === undefined ? "More pages" : undefined,
      // The page itself is in the sidebar, so this is only the way to it
      "aria-current": props.active ? "true" : undefined,
      "aria-expanded": props.onClick ? undefined : "false",
      onClick: (event: Event) => toggleSidebar(event.currentTarget as HTMLElement),
      ...props,
    },
    text
  );
}
