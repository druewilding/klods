import type { KlodsAttrs, KlodsNode } from "../core.js";
import { el, mergeClasses } from "../core.js";
import type { ChartItem, ChartProps, ChartSeries } from "./chart.js";
import { chartFrame, countOf, isNumber, scaleFor, seriesColor, short, valuesOf } from "./chart.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor } from "./chart-color.js";

export type ColumnChartItem = ChartItem & {
  /** A quieter second line, under the label, such as the year. */
  note?: string | number;
  /** Makes the whole column a link. */
  href?: string;
  /** The one that's being shown. The others are fainter. */
  current?: boolean;
  /** A color of its own, instead of the chart's. */
  color?: ChartColor;
};

export type ColumnChartProps = ChartProps & {
  items: Array<ColumnChartItem & KlodsAttrs>;
  /** What each number is, when every `value` has more than one. Their columns go side by side. */
  series?: ChartSeries[];
  /** The color of every column that doesn't have its own (default: 1). */
  color?: ChartColor;
};

// In parts of 100: the space beside an item's columns, the gap between two of
// them (less when there are many), and the least height one has, so that a tiny amount can still be seen
const SPACE = 12;
const GAP = 6;
const SHORTEST = 1.5;

/**
 * Columns side by side, up from nothing or down from it, with amounts up the
 * side: `columnChart({ items: [{ label: "Jan", value: 320 }, …] })`. Pointing at
 * one says how much it is, and so do screen readers.
 */
export function columnChart(props: ColumnChartProps & KlodsAttrs): KlodsNode {
  const { items, series, color = 1, max, label, format, axis, class: extraClass, ...rest } = props;
  const scale = scaleFor(
    items.flatMap(({ value }) => valuesOf(value)),
    { max }
  );
  const zero = scale.down(0);
  // The same for every item, so that one without all of its numbers still lines up
  const count = countOf(items, series);
  const room = 100 - 2 * SPACE;
  const gap = Math.min(GAP, room / (3 * count));
  const width = (room - gap * (count - 1)) / count;
  const colorOf = (place: number) => (count > 1 ? seriesColor(series, place) : (series?.[0]?.color ?? color));

  return chartFrame({
    items,
    series,
    scale,
    label,
    format,
    axis,
    attrs: { ...rest, class: mergeClasses("klods-chart klods-column-chart", extraClass as KlodsAttrs["class"]) },
    shapes: (item) =>
      valuesOf(item.value).map((value, i) => {
        if (!isNumber(value) || value === 0) return undefined;
        const height = Math.max(Math.abs(scale.down(value) - zero), SHORTEST);
        return el("rect", {
          class: mergeClasses(
            "klods-column-chart__column",
            value < 0 ? "klods-column-chart__column--below" : undefined,
            chartColor(item.color ?? colorOf(i))
          ),
          x: `${short(SPACE + i * (width + gap))}%`,
          y: `${short(value < 0 ? zero : zero - height)}%`,
          width: `${short(width)}%`,
          height: `${short(height)}%`,
        });
      }),
    swatch: (place) =>
      el("rect", {
        class: mergeClasses("klods-chart__swatch", chartColor(colorOf(place))),
        width: "100%",
        height: "100%",
      }),
  });
}
