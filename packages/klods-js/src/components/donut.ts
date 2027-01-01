import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses } from "../core.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor, chartColorAt } from "./chart-color.js";
import type { ChartListItem } from "./chart-list.js";

export type DonutItem = Omit<ChartListItem, "label" | "amount"> & {
  /** What it is. */
  label: string;
  /** How big the slice is, next to the others. Only what's more than 0 is drawn. */
  value: number;
  /** The value in words, such as `"€320"` (default: the value itself). */
  amount?: string | number;
  /** Makes the slice a link. The list beside it needs the same link, for anyone using a keyboard. */
  href?: string;
  /** Its color (default: the next of the theme's seven, then `"rest"`). */
  color?: ChartColor;
};

export type DonutProps = {
  items: Array<DonutItem & KlodsAttrs>;
  /** Describes the ring for screen readers, for when there's no list beside it that says the same. */
  label?: string;
};

// The ring is in a square of 200, and this is how far the middle of its band
// is from the center. Gaps and slices are in parts of the whole.
const CENTER = 100;
const RADIUS = 84;
const GAP = 0.004;
const THINNEST = 0.002;

// Clockwise from the top
function point(turn: number): string {
  const angle = turn * 2 * Math.PI;
  return [CENTER + RADIUS * Math.sin(angle), CENTER - RADIUS * Math.cos(angle)]
    .map((n) => Number(n.toFixed(3)))
    .join(" ");
}

const arc = (to: number, long: boolean) => `A ${RADIUS} ${RADIUS} 0 ${long ? 1 : 0} 1 ${point(to)}`;

// An arc can't end where it started, so a whole ring is two halves
const WHOLE = `M ${point(0)} ${arc(0.5, false)} ${arc(1, false)}`;

function slicePath(from: number, size: number): string {
  if (size === 1) return WHOLE;
  const length = Math.max(size - GAP, THINNEST);
  return `M ${point(from)} ${arc(from + length, length > 0.5)}`;
}

const shareText = (share: number) => (share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

// The text in something, as far as it's known before it's drawn
const textsIn = (child: KlodsChild): string[] =>
  Array.isArray(child)
    ? child.flatMap(textsIn)
    : child instanceof KlodsNode
      ? child.children.flatMap(textsIn)
      : typeof child === "string" || typeof child === "number"
        ? [String(child)]
        : [];

/** What a slice says when you point at it, with its share, unless the amount is one already. */
function sliceTitle(name: string, amount: string | number, share: number): string {
  return `${name}: ${amount}${String(amount).includes("%") ? "" : ` (${shareText(share)})`}`;
}

/**
 * One whole shared out into parts, as slices of a ring, biggest first. What you
 * put inside goes in the middle, like `stat({ label: "Spent" }, "€741")`. Put a
 * `chartList` with the same items beside it, in a `chartPair`, so that it's in
 * words too. Long amounts are written a little smaller, to fit.
 */
export function donut(props: DonutProps & KlodsAttrs, children?: KlodsChild | KlodsChild[]): KlodsNode {
  const { items, label, class: extraClass, ...rest } = props;
  const size = ({ value }: DonutItem) => (Number.isFinite(value) && value > 0 ? value : 0);
  const total = items.reduce((sum, item) => sum + size(item), 0);

  let from = 0;
  const slices = items.map((item, i) => {
    if (size(item) === 0) return undefined;
    const {
      label: name,
      value,
      amount = value,
      note: _note,
      href,
      color = chartColorAt(i),
      class: itemClass,
      ...itemRest
    } = item;
    const share = size(item) / total;
    const path = el(
      "path",
      {
        ...(href === undefined ? itemRest : {}),
        class: mergeClasses("klods-donut__slice", chartColor(color), itemClass as KlodsAttrs["class"]),
        d: slicePath(from, share),
      },
      el("title", sliceTitle(name, amount, share))
    );
    from += share;
    return href === undefined ? path : el("a", { href, ...itemRest, tabindex: "-1" }, path);
  });

  const long = textsIn(children).some((text) => text.length > 10);
  const donutClass = mergeClasses(
    "klods-donut",
    long ? "klods-donut--long" : undefined,
    extraClass as KlodsAttrs["class"]
  );
  return el("div", { ...rest, class: donutClass }, [
    el(
      "svg",
      {
        viewBox: `0 0 ${2 * CENTER} ${2 * CENTER}`,
        ...(label === undefined ? { "aria-hidden": "true" } : { role: "img", "aria-label": label }),
        class: "klods-donut__ring",
      },
      total > 0 ? slices : el("path", { class: "klods-donut__slice klods-donut__slice--empty", d: WHOLE })
    ),
    children !== undefined ? el("div", { class: "klods-donut__middle" }, children) : undefined,
  ]);
}
