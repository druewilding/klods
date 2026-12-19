import { builder } from "../core.js";

export type EyebrowProps = {
  /** Muted (the default), or in the accent color to stand out. */
  variant?: "default" | "accent";
};

/**
 * A small, bold, uppercase label: above a title, or as a heading inside a
 * section of a page. It's a `<p>`; for a heading, put the class on one, as in
 * `h2({ class: "klods-eyebrow" }, "Techniques")`.
 */
export const eyebrow = builder<EyebrowProps>({
  tag: "p",
  base: "klods-eyebrow",
  modifiers: {
    variant: (v) => (v && v !== "default" ? `klods-eyebrow--${v}` : undefined),
  },
});
