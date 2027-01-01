import { builder, tagBuilder } from "../core.js";

export type DetailsProps = {
  open?: boolean;
  /**
   * Quieter kinds, with no frame: `"button"` makes the summary look like a small
   * button, for "See the rest", and `"plain"` makes it only a few words, in the
   * color of a link.
   */
  variant?: "default" | "button" | "plain";
};
export const details = builder<DetailsProps>({
  tag: "details",
  base: "klods-details",
  modifiers: {
    variant: (v) => (v && v !== "default" ? `klods-details--${v}` : undefined),
  },
});
export const summary = tagBuilder("summary");
