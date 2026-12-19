import type { KlodsAttrs, KlodsChild } from "../core.js";
import { builder, KlodsNode, normalizeArgs } from "../core.js";

export type ButtonProps = {
  /** `"ghost-danger"` is a ghost button with red text, for actions like Reset that shouldn't shout. */
  variant?: "default" | "primary" | "danger" | "ghost" | "ghost-danger";
  type?: "button" | "submit" | "reset";
  /** Smaller or larger text and padding (default: "medium"), as for icons. */
  size?: "small" | "medium" | "large";
};

const buttonModifiers = {
  variant: (v: ButtonProps["variant"]) =>
    v === "ghost-danger"
      ? "klods-button--ghost klods-button--danger"
      : v && v !== "default"
        ? `klods-button--${v}`
        : undefined,
  size: (s: ButtonProps["size"]) =>
    s === "small" ? "klods-button--sm" : s === "large" ? "klods-button--lg" : undefined,
};
const buttonBase = builder<ButtonProps>({ tag: "button", base: "klods-button", modifiers: buttonModifiers });
const linkBase = builder<ButtonProps>({ tag: "a", base: "klods-button", modifiers: buttonModifiers });

export function button(): KlodsNode;
export function button(children: KlodsChild | KlodsChild[]): KlodsNode;
export function button(props: (ButtonProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function button(
  a?: (ButtonProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<ButtonProps & KlodsAttrs>(a, b);
  if (props.href) {
    return linkBase(props, children);
  }
  // Default `type="button"` so it never accidentally submits a form.
  return buttonBase({ type: "button", ...props } as ButtonProps & KlodsAttrs, children);
}
