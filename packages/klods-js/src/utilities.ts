// Utility builders — thin wrappers over the most-reached-for klods-css utility classes.

import { builder } from "./core.js";

// ── Push ─────────────────────────────────────────────────────────────────
// Renders a <span class="klods-push">.
// Pushes siblings to the end of a flex/grid row by consuming all remaining
// inline space (margin-inline-start: auto).
export const push = builder({ tag: "span", base: "klods-push" });

// ── Fill ─────────────────────────────────────────────────────────────────
// Renders a <div class="klods-fill">.
// Grows to fill available flex/grid space (flex: 1 1 auto).
// Useful as a wrapper when you need one slot to absorb leftover room —
// e.g. equal-width side groups in a header to center a middle item.
export const fill = builder({ tag: "div", base: "klods-fill" });

// ── Numeric ──────────────────────────────────────────────────────────────
// Renders a <span class="klods-numeric">.
// An amount or another number: on one line, with digits of equal width, so that
// numbers under each other line up. In a table, use `td({ numeric: true })`.
export type NumericProps = {
  /** A status color. Say what it means in words or with a sign too, like "+€40.00". */
  variant?: "default" | "success" | "warning" | "danger" | "info";
};
export const numeric = builder<NumericProps>({
  tag: "span",
  base: "klods-numeric",
  modifiers: {
    variant: (v) => (v && v !== "default" ? `klods-text-${v}` : undefined),
  },
});
