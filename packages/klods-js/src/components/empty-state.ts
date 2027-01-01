import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";

export type EmptyStateProps = {
  /** An emoji, which screen readers skip, or an icon, an image or an SVG of your own. */
  picture?: KlodsChild;
  /** A few words in bold. Use an `h2("…")` if it should be a real heading. */
  heading?: KlodsChild | KlodsChild[];
  /** A button or two, under the words. */
  actions?: KlodsChild | KlodsChild[];
  /** A small one has its picture beside the words, for a smaller part of a page. */
  size?: "small" | "medium";
};

/**
 * What a page or a card says when there's nothing in it, or nothing left to do.
 *
 * @example
 * emptyState({ picture: "🧶", heading: "No projects yet", actions: button("Add a project") }, "What will you make first?")
 */
export function emptyState(): KlodsNode;
export function emptyState(children: KlodsChild | KlodsChild[]): KlodsNode;
export function emptyState(
  props: (EmptyStateProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function emptyState(
  a?: (EmptyStateProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<EmptyStateProps & KlodsAttrs>(a, b);
  const { picture, heading, actions, size, class: extraClass, ...rest } = props;
  const part = (name: string, content: KlodsChild | KlodsChild[]): KlodsNode | undefined =>
    content === undefined || content === null ? undefined : el("div", { class: `klods-empty-state__${name}` }, content);

  return el(
    "div",
    {
      ...rest,
      class: mergeClasses(
        "klods-empty-state",
        size === "small" ? "klods-empty-state--small" : undefined,
        extraClass as KlodsAttrs["class"]
      ),
    },
    [
      part(
        "picture",
        typeof picture === "string"
          ? el("span", { class: "klods-empty-state__emoji", "aria-hidden": "true" }, picture)
          : picture
      ),
      el("div", { class: "klods-empty-state__body" }, [
        part("heading", heading),
        part("text", children),
        part("actions", actions),
      ]),
    ]
  );
}
