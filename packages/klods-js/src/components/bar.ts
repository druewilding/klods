import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses } from "../core.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor } from "./chart-color.js";

export type BarProps = {
  /** How much of the bar is filled, from 0 to `max`. */
  value: number;
  /** The value that fills the whole bar (default: 1). */
  max?: number;
  /** The color of the bar (default: 1, the first of the theme's chart colors). */
  color?: ChartColor;
  /** Draws a line across the bar at this value, for what's usual or a limit. */
  mark?: number;
};

// How far along something is, for an SVG. Never off either end.
function percent(value: number, max: number): string {
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) || 0 : 0;
  return `${Number((share * 100).toFixed(2))}%`;
}

/**
 * A bar that shows how big something is, in any of the chart colors. It's only
 * for show, and hidden from screen readers, so say the amount in words beside
 * it. For how far along something is, use `progress`. For a whole bar chart,
 * use `barList`.
 */
export function bar(props: BarProps & KlodsAttrs): KlodsNode {
  const { value, max = 1, color, mark, class: extraClass, ...rest } = props;
  return el(
    "svg",
    {
      "aria-hidden": "true",
      ...rest,
      class: mergeClasses("klods-bar", chartColor(color), extraClass as KlodsAttrs["class"]),
    },
    [
      el("rect", { class: "klods-bar__track", width: "100%", height: "100%" }),
      el("rect", { class: "klods-bar__fill", width: percent(value, max), height: "100%" }),
      mark !== undefined
        ? el("rect", { class: "klods-bar__mark", x: percent(mark, max), y: "-25%", width: "2", height: "150%" })
        : undefined,
    ]
  );
}

export type BarListItem = {
  /** What the bar is for. */
  label: KlodsChild | KlodsChild[];
  /** How long the bar is. */
  value: number;
  /** The value in words, such as `"€320"` (default: the value itself). */
  amount?: KlodsChild | KlodsChild[];
  /** A quieter second line, under the label. */
  note?: KlodsChild | KlodsChild[];
  /** Makes the whole row a link. */
  href?: string;
  /** A color of its own, instead of the list's. */
  color?: ChartColor;
  /** Draws a line across the bar at this value. Say what it is in the `note`. */
  mark?: number;
};

export type BarListProps = {
  items: Array<BarListItem & KlodsAttrs>;
  /**
   * The value that fills a whole bar. It's the largest value or mark when left
   * out. Use the total to show each one's share of it.
   */
  max?: number;
  /** The color of every bar that doesn't have its own (default: 1). */
  color?: ChartColor;
};

/**
 * A bar chart that's also a list, with a name, an amount and a bar on each row,
 * all on the same scale. Say what it's about with a heading or an `aria-label`.
 */
export function barList(props: BarListProps & KlodsAttrs): KlodsNode {
  const { items, max, color, class: extraClass, ...rest } = props;
  // One that isn't a number is only missing its own bar
  const scale = max ?? Math.max(0, ...items.flatMap((item) => [item.value, item.mark ?? 0]).filter(Number.isFinite));

  const rows = items.map((item) => {
    const { label, value, amount = value, note, href, color: ownColor, mark, class: itemClass, ...itemRest } = item;
    const link = href !== undefined;
    return el("li", { ...(link ? {} : itemRest), class: mergeClasses(itemClass as KlodsAttrs["class"]) || undefined }, [
      el(link ? "a" : "div", { ...(link ? { href, ...itemRest } : {}), class: "klods-bar-list__row" }, [
        el("span", { class: "klods-bar-list__label" }, [
          el("span", { class: "klods-bar-list__name" }, label),
          note !== undefined ? el("span", { class: "klods-bar-list__note" }, note) : undefined,
        ]),
        el("span", { class: "klods-bar-list__amount" }, amount),
        bar({ value, max: scale, color: ownColor, mark }),
      ]),
    ]);
  });

  return el(
    "ul",
    { ...rest, class: mergeClasses("klods-bar-list", chartColor(color), extraClass as KlodsAttrs["class"]) },
    rows
  );
}
