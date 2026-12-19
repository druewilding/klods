import type { KlodsAttrs, KlodsChild, KlodsNode } from "../core.js";
import { el, mergeClasses, normalizeArgs } from "../core.js";

export type ProgressProps = {
  /** How far along it is, from 0 to `max`. Leave it out when nobody knows yet, and a bar slides along instead. */
  value?: number;
  /** The value when it's finished (default: 1, as for the browser's own `<progress>`). */
  max?: number;
  /** Says what's in progress, for screen readers. Leave it out when a `<label for>` already says it. */
  label?: string;
  variant?: "default" | "success" | "warning" | "info" | "danger";
};

/**
 * A thin rounded bar that shows how far along something is. It's the browser's
 * own `<progress>`, so screen readers say how far along it is. Give it a
 * `label`, or a `<label for>` pointing at its `id`. Children are only shown by
 * browsers without `<progress>`, so they can say the value in words.
 */
export function progress(): KlodsNode;
export function progress(children: KlodsChild | KlodsChild[]): KlodsNode;
export function progress(props: (ProgressProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function progress(
  a?: (ProgressProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<ProgressProps & KlodsAttrs>(a, b);
  const { value, max, label, variant, class: extraClass, ...rest } = props;
  return el(
    "progress",
    {
      ...rest,
      value,
      max,
      "aria-label": label,
      class: mergeClasses(
        "klods-progress",
        variant && variant !== "default" ? `klods-progress--${variant}` : undefined,
        extraClass as KlodsAttrs["class"]
      ),
    },
    children
  );
}
