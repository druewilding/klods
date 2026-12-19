import type { KlodsAttrs, KlodsChild, KlodsNode } from "../core.js";
import { builder, normalizeArgs } from "../core.js";

export type CardProps = {
  elevated?: boolean;
  /** Clicking anywhere on the card follows the `cardLink` in its title. */
  clickable?: boolean;
};
export const card = builder<CardProps>({
  tag: "div",
  base: "klods-card",
  modifiers: { elevated: "klods-card--elevated", clickable: "klods-card--clickable" },
});
export const cardTitle = builder({ tag: "h3", base: "klods-card__title" });
export const cardBody = builder({ tag: "div", base: "klods-card__body" });
export const cardFooter = builder({ tag: "div", base: "klods-card__footer" });

const cardLinkAnchor = builder({ tag: "a", base: "klods-card__link" });
const cardLinkButton = builder({ tag: "button", base: "klods-card__link" });

/**
 * The link that a `clickable` card follows when it's clicked anywhere. Put it
 * in the card's title: with an `href` it's a link, and without one it's a
 * button, for an `onclick`. Other buttons and links in the card still work.
 *
 * @example
 * card({ clickable: true }, [cardTitle(cardLink({ href: "/scarf" }, "Scarf")), cardBody("Two colors, in stripes.")])
 */
export function cardLink(): KlodsNode;
export function cardLink(children: KlodsChild | KlodsChild[]): KlodsNode;
export function cardLink(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function cardLink(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [props, children] = normalizeArgs<KlodsAttrs>(a, b);
  if (props.href) {
    return cardLinkAnchor(props, children);
  }
  // Default `type="button"` so it never submits a form
  return cardLinkButton({ type: "button", ...props }, children);
}
