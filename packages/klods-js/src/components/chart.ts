// What `columnChart`, `lineChart` and `sparkline` share. Only the types are
// exported from klods-js.

import type { KlodsAttrs, KlodsChild, KlodsNode } from "../core.js";
import { el, mergeClasses } from "../core.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor, chartColorAt } from "./chart-color.js";

/** One number, or nothing where there isn't one. */
export type ChartValue = number | null | undefined;

export type ChartItem = {
  /** What it is, in a word or less, such as `"Jan"`. */
  label?: string | number;
  /** What it is in full, such as `"January 2026"`, for when you point at it (default: the label). */
  name?: string | number;
  /** How much of it there is, or one number for each of the `series`. */
  value: ChartValue | ChartValue[];
  /** The value in words, such as `"€320"` (default: the value, written by `format`). */
  amount?: string | number;
};

export type ChartSeries = {
  /** What it is, for the legend above the chart. Without one, it isn't in the legend. */
  label?: string;
  /** Its color (default: the next of the theme's seven, then `"rest"`). */
  color?: ChartColor;
};

export type ChartProps = {
  /** Says what the chart is about, for screen readers. Leave it out when a heading already does. */
  label?: string;
  /** Writes an amount, up the side and when you point at something, such as `(n) => "€" + n`. */
  format?: (value: number) => string;
  /** Leave out the amounts up the side, and their lines, with `false`. */
  axis?: boolean;
  /** Makes room for at least this much, so that charts beside each other can be on the same scale. */
  max?: number;
};

export const isNumber = (value: ChartValue): value is number => typeof value === "number" && Number.isFinite(value);

export const valuesOf = (value: ChartValue | ChartValue[]): ChartValue[] => (Array.isArray(value) ? value : [value]);

/** The place of the last one that has a number, or -1. */
export const lastNumber = (values: ChartValue[]) => values.map(isNumber).lastIndexOf(true);

/** A number for an SVG, without a long tail. */
export const short = (n: number) => Number(n.toFixed(2));

const percent = (n: number) => `${short(n)}%`;

export type Scale = {
  lowest: number;
  highest: number;
  /** How far down a number is, out of 100. `flat` is where it is when there's nothing to compare it with. */
  down: (value: number, flat?: number) => number;
};

export function scaleFor(values: ChartValue[], { min = 0, max = 0 }: { min?: number; max?: number } = {}): Scale {
  const numbers = values.filter(isNumber);
  const lowest = Math.min(min, ...numbers);
  // Without a `max`, nothing needs room above the numbers but 0 itself
  const highest = Math.max(max === 0 ? min : max, ...numbers);
  const down = (value: number, flat = 100) =>
    highest === lowest ? flat : (100 * (highest - value)) / (highest - lowest);
  return { lowest, highest, down };
}

// The most gaps there can be between the amounts up the side
const GAPS = 5;
// Sums of fractions are never quite right: 0.3 / 0.1 is a little under 3
const NEARLY = 1e-9;

/** The round numbers to mark up the side of a chart, such as 0, 2000 and 4000. */
export function ticksBetween(lowest: number, highest: number, wholeNumbers: boolean): number[] {
  if (highest === lowest) return [lowest];
  const size = (highest - lowest) / GAPS;
  const tens = 10 ** Math.floor(Math.log10(size));
  const round = [1, 2, 5, 10].map((times) => times * tens).find((step) => step >= size * (1 - NEARLY)) ?? 10 * tens;
  // There's no such thing as half a cat
  const step = wholeNumbers ? Math.max(1, round) : round;
  const first = Math.ceil(lowest / step - NEARLY);
  const last = Math.floor(highest / step + NEARLY);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

/** A curve through some points that never goes higher or lower than the ones on either side of it. */
export function curve(points: Array<[number, number]>): string {
  const changes = points.slice(1).map(([, y], i) => y - points[i]![1]);
  // Level where the line turns, and gentle everywhere else
  const slopes = points.map((_, i) => {
    const before = changes[i - 1];
    const after = changes[i];
    if (before === undefined || after === undefined) return before ?? after ?? 0;
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M ${short(x)} ${short(y)}`;
      const [fromX, fromY] = points[i - 1]!;
      const third = (x - fromX) / 3;
      return `C ${short(fromX + third)} ${short(fromY + slopes[i - 1]! / 3)} ${short(x - third)} ${short(y - slopes[i]! / 3)} ${short(x)} ${short(y)}`;
    })
    .join(" ");
}

/** Level until the next point, and then straight up or down to it. */
export function steps(points: Array<[number, number]>): string {
  return points.map(([x, y], i) => (i === 0 ? `M ${short(x)} ${short(y)}` : `H ${short(x)} V ${short(y)}`)).join(" ");
}

/** A line through some points, in pieces where there are gaps. One on its own is a dot. */
export function linePath(points: Array<[number, number] | undefined>, draw = curve): string {
  const pieces: Array<Array<[number, number]>> = [[]];
  for (const point of points) {
    if (point) pieces[pieces.length - 1]!.push(point);
    else pieces.push([]);
  }
  return pieces
    .filter((piece) => piece.length > 0)
    .map((piece) => (piece.length === 1 ? `${draw(piece)} h 0` : draw(piece)))
    .join(" ");
}

/**
 * Draws something in one color above a height, and in another below it. Each
 * is in a small `<svg>` that cuts it off there, which needs no `id`s.
 */
export function splitAt(height: number, above: KlodsNode, below: KlodsNode): KlodsNode[] {
  // Past the edges, or the round ends of a line would be cut off too
  const part = (y: number, tall: number, child: KlodsNode) =>
    el(
      "svg",
      { x: -50, y, width: 200, height: tall, viewBox: `-50 ${y} 200 ${tall}`, preserveAspectRatio: "none" },
      child
    );
  const cut = short(height);
  return [part(-50, short(cut + 50), above), part(cut, short(150 - cut), below)];
}

const lengthOf = (label: string | number | undefined) => [...String(label ?? "")].length;

/**
 * The name of something, with all but its first letter in a piece of its own,
 * which goes when there's no room. How much room that is depends on the longest
 * name in the chart, so that they all shorten together.
 */
function shortening(label: string | number, longest: number): KlodsChild {
  const letters = [...String(label)];
  // Only for words: "2" isn't short for 2026
  if (letters.length < 2 || !letters.every((letter) => /\p{L}|\p{M}/u.test(letter))) return label;
  const kind = longest > 6 ? "klods-chart__rest--long" : longest > 4 ? "klods-chart__rest--medium" : undefined;
  return [letters[0], el("span", { class: mergeClasses("klods-chart__rest", kind) }, letters.slice(1).join(""))];
}

/** What something says when you point at it, which screen readers read too. */
function wordsFor(item: ChartItem, series: ChartSeries[] | undefined, format: (value: number) => string): string {
  const { label, name = label, value } = item;
  const amount =
    item.amount ??
    valuesOf(value)
      .map((one, i) => (isNumber(one) ? [series?.[i]?.label, format(one)].filter(Boolean).join(" ") : undefined))
      .filter((words) => words !== undefined)
      .join(", ");
  return [name, amount].filter((words) => words !== undefined && words !== "").join(": ");
}

type FrameItem = ChartItem & {
  note?: string | number;
  href?: string;
  current?: boolean;
  color?: ChartColor;
  class?: KlodsAttrs["class"];
};

type Frame = ChartProps & {
  items: Array<FrameItem & KlodsAttrs>;
  series?: ChartSeries[];
  scale: Scale;
  /** What's drawn behind the items, in a box that's 100 by 100. */
  behind?: KlodsChild;
  /** What's drawn for each item, in a box of its own. */
  shapes: (item: FrameItem, place: number) => KlodsChild;
  /** What shows the color of one of the series. */
  swatch: (place: number) => KlodsNode;
  /** Names only the first and last item, for when there are too many. */
  onlyEnds?: boolean;
  attrs: KlodsAttrs;
};

/** How many numbers there are for each item: the most that any has, or one for each of the series. */
export const countOf = (items: ChartItem[], series: ChartSeries[] | undefined): number =>
  Math.max(1, series?.length ?? 0, ...items.map(({ value }) => valuesOf(value).length));

/** The color of one of the series, when there's more than one. */
export const seriesColor = (series: ChartSeries[] | undefined, place: number): ChartColor =>
  series?.[place]?.color ?? chartColorAt(place);

/** A chart with its amounts up the side, its items side by side, and what they're called underneath. */
export function chartFrame(frame: Frame): KlodsNode {
  const { items, series, scale, label, format = String, axis = true, behind, shapes, swatch, onlyEnds, attrs } = frame;
  const { lowest, highest, down } = scale;
  const numbers = items.flatMap(({ value }) => valuesOf(value)).filter(isNumber);
  const ticks = axis ? ticksBetween(lowest, highest, numbers.every(Number.isInteger)) : [];
  const line = (value: number, kind?: string) =>
    el("path", { class: mergeClasses("klods-chart__line", kind), d: `M 0 ${short(down(value))} H 100` });

  const longest = Math.max(0, ...items.map((item) => lengthOf(item.label)));
  const rows = items.map((item, i) => {
    const {
      label: itemLabel,
      name: _name,
      value: _value,
      amount: _amount,
      color: _color,
      note,
      href,
      current,
      class: itemClass,
      ...itemRest
    } = item;
    const link = href !== undefined;
    // What you point at says it above the chart, where there's room for it
    const across = (i + 0.5) / items.length;
    const side = across < 1 / 3 ? "start" : across > 2 / 3 ? "end" : undefined;
    return el("li", { ...(link ? {} : itemRest), class: mergeClasses(itemClass) || undefined }, [
      el(
        link ? "a" : "div",
        {
          ...(link ? { href, ...itemRest } : {}),
          class: "klods-chart__item",
          "aria-current": current ? "true" : undefined,
        },
        [
          el("svg", { class: "klods-chart__shapes", "aria-hidden": "true" }, shapes(item, i)),
          el(
            "span",
            { class: mergeClasses("klods-chart__words", side && `klods-chart__words--${side}`) },
            wordsFor(item, series, format)
          ),
          !onlyEnds && (itemLabel !== undefined || note !== undefined)
            ? el("span", { class: "klods-chart__label", "aria-hidden": "true" }, [
                itemLabel !== undefined
                  ? el("span", { class: "klods-chart__name" }, shortening(itemLabel, longest))
                  : undefined,
                note !== undefined ? el("span", { class: "klods-chart__note" }, note) : undefined,
              ])
            : undefined,
        ]
      ),
    ]);
  });

  const legend = series?.flatMap(({ label: name }, i) =>
    name ? [el("li", [el("svg", { class: "klods-chart__key", "aria-hidden": "true" }, swatch(i)), name])] : []
  );

  const ends = onlyEnds ? [items[0], items.length > 1 ? items[items.length - 1] : undefined] : [];
  return el("div", attrs, [
    legend?.length ? el("ul", { class: "klods-chart__legend" }, legend) : undefined,
    axis
      ? el("div", { class: "klods-chart__axis", "aria-hidden": "true" }, [
          // As wide as the longest amount, thanks to these, which aren't shown
          ticks.map((tick) => el("span", format(tick))),
          el(
            "svg",
            ticks.map((tick) => el("text", { x: "100%", y: percent(down(tick)), dy: "0.35em" }, format(tick)))
          ),
        ])
      : undefined,
    el("div", { class: "klods-chart__plot" }, [
      el(
        "svg",
        { class: "klods-chart__lines", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" },
        [
          ticks.filter((tick) => tick !== 0).map((tick) => line(tick)),
          lowest <= 0 && highest >= 0 ? line(0, "klods-chart__line--zero") : undefined,
          behind,
        ]
      ),
      el("ul", { class: "klods-chart__items", "aria-label": label }, rows),
      ends[0]?.label !== undefined || ends[1]?.label !== undefined
        ? el(
            "div",
            { class: "klods-chart__ends", "aria-hidden": "true" },
            ends.map((end) => end && el("span", end.label ?? ""))
          )
        : undefined,
    ]),
  ]);
}

/** A dot for an item at this height, in the middle of its box. */
export const dot = (height: number, color: ChartColor, kind?: string): KlodsNode =>
  el("circle", {
    class: mergeClasses("klods-line-chart__dot", kind, chartColor(color)),
    cx: "50%",
    cy: percent(height),
    r: 5,
  });
