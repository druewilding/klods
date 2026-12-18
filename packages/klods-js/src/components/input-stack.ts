import type { KlodsAttrs, KlodsChild } from "../core.js";
import { classNames, el, KlodsNode, normalizeArgs } from "../core.js";

/**
 * Inputs, selects and textareas one above another in one frame, with a line
 * between them, like a commit's subject and description. The frame shows the
 * focus, as for one input. Give it an `aria-label` that names them all, and
 * each control its own.
 */
export function inputStack(): KlodsNode;
export function inputStack(children: KlodsChild | KlodsChild[]): KlodsNode;
export function inputStack(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function inputStack(
  a?: KlodsAttrs | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [{ class: extraClass, ...rest }, children] = normalizeArgs<KlodsAttrs>(a, b);
  return el(
    "div",
    { role: "group", ...rest, class: classNames(["klods-input-stack", classNames(extraClass as KlodsAttrs["class"])]) },
    children
  );
}
