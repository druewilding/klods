import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";
import { button } from "./button.js";

export type PaginationProps = {
  /** Where the page before this one is. Leave it out on the first page. For a button, pass `{ onClick }` instead. */
  previous?: string | KlodsAttrs;
  /** Where the page after this one is. Leave it out on the last page. For a button, pass `{ onClick }` instead. */
  next?: string | KlodsAttrs;
  /** The words on the previous link (default: "Previous"). */
  previousLabel?: KlodsChild;
  /** The words on the next link (default: "Next"). */
  nextLabel?: KlodsChild;
};

/**
 * Links to the parts of a long list before and after this one, with where you
 * are between them. With more than one on a page, give each an `aria-label`.
 *
 * @example
 * pagination({ previous: "?page=1", next: "?page=3" }, "Page 2 of 5")
 */
export function pagination(): KlodsNode;
export function pagination(children: KlodsChild | KlodsChild[]): KlodsNode;
export function pagination(
  props: (PaginationProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function pagination(
  a?: (PaginationProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<PaginationProps & KlodsAttrs>(a, b);
  const {
    previous,
    next,
    previousLabel = "Previous",
    nextLabel = "Next",
    class: extraClass,
    ...rest
  } = props as PaginationProps & KlodsAttrs;

  const step = (to: string | KlodsAttrs | undefined, side: "previous" | "next", words: KlodsChild) => {
    if (!to) return undefined;
    const { class: stepClass, ...attrs } = typeof to === "string" ? ({ href: to } as KlodsAttrs) : to;
    return button(
      {
        size: "small",
        rel: attrs.href ? (side === "previous" ? "prev" : "next") : undefined,
        ...attrs,
        class: mergeClasses(`klods-pagination__${side}`, stepClass),
      },
      words
    );
  };

  return el(
    "nav",
    { "aria-label": "Pages", ...rest, class: mergeClasses("klods-pagination", extraClass as KlodsAttrs["class"]) },
    [
      step(previous, "previous", previousLabel),
      children === undefined || children === null
        ? undefined
        : el("span", { class: "klods-pagination__current" }, children),
      step(next, "next", nextLabel),
    ]
  );
}
