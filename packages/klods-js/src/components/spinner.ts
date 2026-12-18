import type { KlodsAttrs, KlodsNode } from "../core.js";
import { classNames, el } from "../core.js";

export type SpinnerProps = {
  /** Says what's happening, for screen readers. Leave it out when text beside the spinner already says it. */
  label?: string;
};

/**
 * A ring that turns while something is happening. It takes the color and size
 * of the text around it. Without a `label` it's hidden from screen readers, so
 * put text beside it that says what's happening.
 */
export function spinner(props?: (SpinnerProps & KlodsAttrs) | null): KlodsNode {
  const { label, class: extraClass, ...rest } = props ?? {};
  const aria: KlodsAttrs = label ? { "aria-label": label, role: "img" } : { "aria-hidden": "true" };
  return el("span", {
    ...rest,
    ...aria,
    class: classNames(["klods-spinner", classNames(extraClass as KlodsAttrs["class"])]),
  });
}
