/**
 * The color something in a chart is drawn in: one of the theme's seven, in
 * order, `"rest"` for everything else together, or a status color when it means
 * something, like being over budget. Say what it means in words too.
 */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | "rest" | "success" | "warning" | "danger" | "info";

/** The class for a chart color, for pieces of your own: `box({ class: chartColor(2) })` sets `--klods-chart-color`. */
export function chartColor(color: ChartColor): string;
export function chartColor(color: ChartColor | undefined): string | undefined;
export function chartColor(color: ChartColor | undefined): string | undefined {
  return color === undefined ? undefined : `klods-chart-color-${color}`;
}

/** The color for the thing at this place in a chart, from 0. After seven, they're all `"rest"`. */
export function chartColorAt(place: number): ChartColor {
  return place < 7 ? ((place + 1) as ChartColor) : "rest";
}
