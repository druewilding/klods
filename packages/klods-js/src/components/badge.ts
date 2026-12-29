import { builder } from "../core.js";

export type BadgeProps = {
  variant?: "default" | "accent" | "success" | "warning" | "info" | "danger";
  /** Keeps the badge on one line, no wider than what it's in, ending long text with "…". */
  truncate?: boolean;
};
export const badge = builder<BadgeProps>({
  tag: "span",
  base: "klods-badge",
  modifiers: {
    variant: (v) => (v && v !== "default" ? `klods-badge--${v}` : undefined),
    truncate: (v) => (v ? "klods-badge--truncate" : undefined),
  },
});
