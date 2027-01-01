import type { KlodsAttrs, KlodsChild } from "../core.js";
import { builder, KlodsNode, normalizeArgs, tagBuilder } from "../core.js";
import { withAriaCurrent } from "./_utils.js";

export type TocProps = { sub?: boolean };
export const toc = builder<TocProps>({ tag: "ul", base: "klods-toc", modifiers: { sub: "klods-toc--sub" } });
export const tocItem = tagBuilder("li");

export type TocLinkProps = {
  /** Marks the link to the current page or section, for screen readers too. */
  active?: boolean;
};
const tocLinkBuilder = builder<TocLinkProps & KlodsAttrs>({
  tag: "a",
  base: "klods-toc__link",
  modifiers: { active: "klods-toc__link--active" },
});
export function tocLink(): KlodsNode;
export function tocLink(children: KlodsChild | KlodsChild[]): KlodsNode;
export function tocLink(props: (TocLinkProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function tocLink(
  a?: (TocLinkProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<TocLinkProps & KlodsAttrs>(a, b);
  return tocLinkBuilder(withAriaCurrent(props), children);
}
