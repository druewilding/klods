import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";

export type StatProps = {
  /** What the number is, in small text above it. */
  label?: KlodsChild | KlodsChild[];
  /** The number in a status color. Say what it means in words or with a sign too. */
  variant?: "default" | "success" | "warning" | "danger" | "info";
};

/** One big number, such as a total or a balance, with a small label above it. */
export function stat(): KlodsNode;
export function stat(children: KlodsChild | KlodsChild[]): KlodsNode;
export function stat(props: (StatProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function stat(
  a?: (StatProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<StatProps & KlodsAttrs>(a, b);
  const { label, variant, class: extraClass, ...rest } = props;
  const color = variant && variant !== "default" ? `klods-text-${variant}` : undefined;

  return el("div", { ...rest, class: mergeClasses("klods-stat", extraClass as KlodsAttrs["class"]) }, [
    label !== undefined ? el("span", { class: "klods-stat__label" }, label) : undefined,
    el("span", { class: mergeClasses("klods-stat__value", color) }, children),
  ]);
}
