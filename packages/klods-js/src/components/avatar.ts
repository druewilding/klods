import type { KlodsAttrs } from "../core.js";
import { el, KlodsNode, mergeClasses } from "../core.js";
import { userIcon } from "../icons.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor } from "./chart-color.js";

export type AvatarProps = {
  /** Image URL. When present renders an <img>; otherwise falls back to an emoji, initials or a generic icon. */
  src?: string;
  /** An emoji, for things rather than people. Screen readers skip it unless there's a `name`. */
  emoji?: string;
  /** Accessible name. Used as alt text for images and to derive initials when there's no src or emoji. */
  name?: string;
  size?: "small" | "medium" | "large";
  /** A soft background in one of the chart colors, behind an emoji, initials or the icon. */
  color?: ChartColor;
};

export function avatar(props?: (AvatarProps & KlodsAttrs) | null): KlodsNode {
  const { src, emoji, name, color, size = "medium", class: extraClass, ...rest } = props ?? {};
  const hasEmoji = !src && !!emoji;
  const hasInitials = !src && !emoji && !!name;
  const cls = mergeClasses(
    "klods-avatar",
    size !== "medium" ? `klods-avatar--${size}` : undefined,
    hasInitials ? "klods-avatar--initials" : undefined,
    hasEmoji ? "klods-avatar--emoji" : undefined,
    color !== undefined ? "klods-avatar--tinted" : undefined,
    chartColor(color),
    extraClass as KlodsAttrs["class"]
  );

  let content: KlodsNode;
  if (src) {
    content = el("img", { src, alt: name ?? "", class: "klods-avatar__img" });
  } else if (emoji) {
    content = el("span", { "aria-hidden": "true" }, emoji);
  } else if (name) {
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("");
    content = el("span", { "aria-hidden": "true" }, initials);
  } else {
    content = userIcon({ size: size === "small" ? "small" : "medium" });
  }

  return el(
    "span",
    {
      ...rest,
      class: cls,
      ...(!src && name ? { role: "img", "aria-label": name } : {}),
    },
    content
  );
}
