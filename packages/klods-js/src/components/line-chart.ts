import type { KlodsAttrs, KlodsNode } from "../core.js";
import { el, mergeClasses } from "../core.js";
import type { ChartItem, ChartProps, ChartSeries } from "./chart.js";
import {
  chartFrame,
  countOf,
  curve,
  dot,
  isNumber,
  lastNumber,
  linePath,
  scaleFor,
  seriesColor,
  short,
  splitAt,
  steps as stepped,
  valuesOf,
} from "./chart.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor } from "./chart-color.js";

export type LineChartSeries = ChartSeries & {
  /** Draws it as a dashed line, for something to compare with, such as what's usual. */
  dashed?: boolean;
};

export type LineChartProps = ChartProps & {
  items: Array<ChartItem & KlodsAttrs>;
  /** What each line is, when every `value` has more than one number. */
  series?: LineChartSeries[];
  /** The color of the line (default: 1). */
  color?: ChartColor;
  /** Another color for the line below 0. Only for a single line. */
  belowZero?: ChartColor;
  /** Goes straight up or down at each item and is level in between, for a total that grows. */
  steps?: boolean;
  /** Where the chart starts, for numbers that are never near 0, such as a weight (default: 0). */
  min?: number;
};

// How far below the line for 0 the color changes, so that a line resting on it
// isn't in two colors
const JUST_BELOW = 1;

/**
 * A line through some numbers, with amounts up the side: `lineChart({ items: [{
 * label: "1 May", value: 320 }, …] })`. The curve never goes past the numbers.
 * Pointing at the chart says how much there was, and so do screen readers. Only
 * the first and last labels are shown.
 */
export function lineChart(props: LineChartProps & KlodsAttrs): KlodsNode {
  const {
    items,
    series,
    color = 1,
    belowZero,
    steps,
    min,
    max,
    label,
    format,
    axis,
    class: extraClass,
    ...rest
  } = props;
  const scale = scaleFor(
    items.flatMap(({ value }) => valuesOf(value)),
    { min, max }
  );
  const count = countOf(items, series);
  const colorOf = (place: number, value = 0) => {
    if (count > 1) return seriesColor(series, place);
    return belowZero !== undefined && value < 0 ? belowZero : (series?.[0]?.color ?? color);
  };
  const pathClass = (place: number, ownColor: ChartColor) =>
    mergeClasses(
      "klods-line-chart__line",
      series?.[place]?.dashed ? "klods-line-chart__line--dashed" : undefined,
      chartColor(ownColor)
    );

  const lines = Array.from({ length: count }, (_, place) => {
    const numbers = items.map(({ value }) => valuesOf(value)[place]);
    const points = numbers.map((one, i): [number, number] | undefined =>
      isNumber(one) ? [(100 * (i + 0.5)) / items.length, scale.down(one)] : undefined
    );
    const last = series?.[place]?.dashed ? -1 : lastNumber(numbers);
    // The last one has a dot, and so does one with nothing on either side, which has no line
    const dotted = numbers.map((_, i) => i === last || (!isNumber(numbers[i - 1]) && !isNumber(numbers[i + 1])));
    return { d: linePath(points, steps ? stepped : curve), dotted };
  });
  const draw = (place: number, ownColor: ChartColor) =>
    el("path", { class: pathClass(place, ownColor), d: lines[place]!.d });
  // When 0 is above the chart, all of the line is below it
  const split = count === 1 && belowZero !== undefined && scale.lowest < 0 && scale.highest >= 0;

  return chartFrame({
    items,
    series,
    scale,
    label,
    format,
    axis,
    onlyEnds: true,
    attrs: { ...rest, class: mergeClasses("klods-chart klods-line-chart", extraClass as KlodsAttrs["class"]) },
    behind: split
      ? splitAt(short(scale.down(0) + JUST_BELOW), draw(0, colorOf(0)), draw(0, belowZero))
      : // The first line is on top
        lines.map((line, i) => (line.d ? draw(i, colorOf(i, scale.highest)) : undefined)).reverse(),
    shapes: ({ value }, i) =>
      valuesOf(value).map((one, place) => {
        if (!isNumber(one)) return undefined;
        const shown = lines[place]!.dotted[i];
        return dot(scale.down(one), colorOf(place, one), shown ? "klods-line-chart__dot--shown" : undefined);
      }),
    swatch: (place) =>
      el("line", { class: pathClass(place, colorOf(place)), x1: "0", x2: "100%", y1: "50%", y2: "50%" }),
  });
}
