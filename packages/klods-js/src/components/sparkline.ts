import type { KlodsAttrs, KlodsNode } from "../core.js";
import { el, mergeClasses } from "../core.js";
import type { ChartValue } from "./chart.js";
import { isNumber, lastNumber, linePath, scaleFor, short, splitAt } from "./chart.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor } from "./chart-color.js";

export type SparklineProps = {
  /** The numbers, evenly spaced. */
  values: ChartValue[];
  /** Describes the line for screen readers, for when the words beside it don't say what matters. */
  label?: string;
  /** The color of the line (default: 1). */
  color?: ChartColor;
  /** Another color for the line below 0. */
  belowZero?: ChartColor;
  /** Where it starts, for numbers that are never near 0, such as a weight (default: 0). */
  min?: number;
};

// Above and below, so that the line isn't cut off
const SPACE = 10;
// How far below 0 the color changes, so that a line resting on 0 isn't in two
// colors. It's more than on a big chart, as this one isn't as high.
const JUST_BELOW = 5;

/**
 * A tiny line that shows which way something is going, to go beside an amount:
 * `sparkline({ values: [3, 5, 4] })`. 0 always has its place, so that a small
 * change doesn't look like a big one, and has a faint line when it's crossed.
 */
export function sparkline(props: SparklineProps & KlodsAttrs): KlodsNode {
  const { values, label, color = 1, belowZero, min, class: extraClass, ...rest } = props;
  const scale = scaleFor(values, { min });
  const height = (value: number) => SPACE + (scale.down(value, 50) * (100 - 2 * SPACE)) / 100;
  const points = values.map((value, i): [number, number] | undefined =>
    isNumber(value) ? [values.length === 1 ? 50 : (100 * i) / (values.length - 1), height(value)] : undefined
  );
  const line = linePath(points);
  const draw = (ownColor: ChartColor) =>
    el("path", { class: mergeClasses("klods-sparkline__line", chartColor(ownColor)), d: line });

  const last = lastNumber(values);
  const end = points[last];
  const below = belowZero !== undefined && scale.lowest < 0;
  return el(
    "svg",
    {
      viewBox: "0 0 100 100",
      preserveAspectRatio: "none",
      ...(label === undefined ? { "aria-hidden": "true" } : { role: "img", "aria-label": label }),
      ...rest,
      class: mergeClasses("klods-sparkline", extraClass as KlodsAttrs["class"]),
    },
    end && [
      scale.lowest < 0 && scale.highest > 0
        ? el("path", { class: "klods-sparkline__zero", d: `M 0 ${short(height(0))} H 100` })
        : undefined,
      // When 0 is above the drawing, all of the line is below it
      below && scale.highest >= 0
        ? splitAt(short(height(0) + JUST_BELOW), draw(color), draw(belowZero))
        : draw(below ? belowZero : color),
      // A line without a length, as its round ends stay round when it's stretched
      el("path", {
        class: mergeClasses("klods-sparkline__end", chartColor(below && values[last]! < 0 ? belowZero : color)),
        d: `M ${short(end[0])} ${short(end[1])} h 0`,
      }),
    ]
  );
}
