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
// is from the center. Gaps and slices are in parts of the whole. A slice has at
// least this much room, gap and all, however little it is.
const CENTER = 100;
const RADIUS = 84;
const GAP = 0.004;
const LEAST_ROOM = 0.006;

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

// How much of the ring each slice gets. Tiny ones get enough to see and point
// at, which the bigger ones make room for.
function roomFor(sizes: number[]): number[] {
  const drawn = sizes.filter((size) => size > 0);
  const least = Math.min(LEAST_ROOM, 1 / drawn.length);
  const rooms = sizes.map(() => 0);
  let sizeLeft = drawn.reduce((sum, size) => sum + size, 0);
  let roomLeft = 1;
  // Smallest first, so that what's left is shared out between bigger ones
  const order = sizes.map((_, i) => i).sort((a, b) => sizes[a]! - sizes[b]!);
  for (const i of order) {
    const size = sizes[i]!;
    if (size === 0) continue;
    const room = Math.max(least, (roomLeft * size) / sizeLeft);
    rooms[i] = room;
    roomLeft -= room;
    sizeLeft -= size;
  }
  return rooms;
}

function slicePath(from: number, room: number): string {
  if (room === 1) return WHOLE;
  // With hundreds of slices, there's less room for gaps too
  const length = Math.max(room - GAP, room / 3);
  return `M ${point(from)} ${arc(from + length, length > 0.5)}`;
}

const shareText = (share: number) => (share < 0.01 ? "<1%" : `${Math.round(share * 100)}%`);

// The text in something, as far as it's known before it's drawn
const textIn = (child: KlodsChild): string =>
  Array.isArray(child)
    ? child.map(textIn).join("")
    : child instanceof KlodsNode
      ? textIn(child.children)
      : typeof child === "string" || typeof child === "number"
        ? String(child)
        : "";

// The big amount of each `stat` in something, without its label
const amountsIn = (child: KlodsChild): string[] => {
  if (Array.isArray(child)) return child.flatMap(amountsIn);
  if (!(child instanceof KlodsNode)) return [];
  const isAmount = mergeClasses(child.attrs.class).split(" ").includes("klods-stat__value");
  return isAmount ? [textIn(child)] : child.children.flatMap(amountsIn);
};

/** What a slice says when you point at it, with its share, unless the amount is one already. */
function sliceTitle(name: string, amount: string | number, share: number): string {
  return `${name}: ${amount}${String(amount).includes("%") ? "" : ` (${shareText(share)})`}`;
}

/**
 * One whole shared out into parts, as slices of a ring, biggest first. What you
 * put inside goes in the middle, like `stat({ label: "Spent" }, "€741")`. Put a
 * `chartList` with the same items beside it, in a `chartPair`, so that it's in
 * words too. A long amount in a `stat` is written a little smaller, to fit.
 */
export function donut(props: DonutProps & KlodsAttrs, children?: KlodsChild | KlodsChild[]): KlodsNode {
  const { items, label, class: extraClass, ...rest } = props;
  const sizes = items.map(({ value }) => (Number.isFinite(value) && value > 0 ? value : 0));
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const rooms = roomFor(sizes);

  let from = 0;
  const slices = items.map((item, i) => {
    const size = sizes[i]!;
    const room = rooms[i]!;
    if (size === 0) return undefined;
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
    const path = el(
      "path",
      {
        ...(href === undefined ? itemRest : {}),
        class: mergeClasses("klods-donut__slice", chartColor(color), itemClass as KlodsAttrs["class"]),
        d: slicePath(from, room),
      },
      el("title", sliceTitle(name, amount, size / total))
    );
    from += room;
    return href === undefined ? path : el("a", { href, ...itemRest, tabindex: "-1" }, path);
  });

  const long = amountsIn(children).some((amount) => amount.length > 10);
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
