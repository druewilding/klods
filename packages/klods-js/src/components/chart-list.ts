import type { KlodsAttrs, KlodsChild } from "../core.js";
import { builder, el, KlodsNode, mergeClasses } from "../core.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor, chartColorAt } from "./chart-color.js";

export type ChartListItem = {
  /** What it is. */
  label: KlodsChild | KlodsChild[];
  /** How much of it there is. */
  value: number;
  /** The value in words, such as `"€320"` (default: the value itself). */
  amount?: KlodsChild | KlodsChild[];
  /** A quieter second line, under the label. */
  note?: KlodsChild | KlodsChild[];
  /** Makes the whole row a link. */
  href?: string;
  /** Its color (default: the next of the theme's seven, then `"rest"`). */
  color?: ChartColor;
};

export type ChartListProps = {
  items: Array<ChartListItem & KlodsAttrs>;
};

/**
 * What's in a chart, in words, with a spot of the same color beside each one.
 * Give it the same `items` as the chart.
 */
export function chartList(props: ChartListProps & KlodsAttrs): KlodsNode {
  const { items, class: extraClass, ...rest } = props;
  const rows = items.map((item, i) => {
    const { label, value, amount = value, note, href, color = chartColorAt(i), class: itemClass, ...itemRest } = item;
    const link = href !== undefined;
    return el("li", { ...(link ? {} : itemRest), class: mergeClasses(itemClass as KlodsAttrs["class"]) || undefined }, [
      el(link ? "a" : "div", { ...(link ? { href, ...itemRest } : {}), class: "klods-chart-list__row" }, [
        el("span", { class: mergeClasses("klods-chart-list__key", chartColor(color)) }),
        el("span", { class: "klods-chart-list__label" }, [
          el("span", { class: "klods-chart-list__name" }, label),
          note !== undefined ? el("span", { class: "klods-chart-list__note" }, note) : undefined,
        ]),
        el("span", { class: "klods-chart-list__amount" }, amount),
      ]),
    ]);
  });
  return el("ul", { ...rest, class: mergeClasses("klods-chart-list", extraClass as KlodsAttrs["class"]) }, rows);
}

/** A chart with its list beside it, or underneath when there's no room: `chartPair([donut(…), chartList(…)])`. */
export const chartPair = builder({ tag: "div", base: "klods-chart-pair" });
