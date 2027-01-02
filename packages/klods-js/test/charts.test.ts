import { describe, expect, it } from "vitest";

import { curve, ticksBetween } from "../src/components/chart.js";
import { type ChartSeries, columnChart, lineChart, sparkline } from "../src/index.js";

const items = (...values: Array<number | null>) => values.map((value, i) => ({ label: `L${i}`, value }));
const all = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => match[1]!);
const words = (html: string) => all(html, /klods-chart__words[^>]*>([^<]*)</g);
const amounts = (html: string) => all(html, /<text[^>]*>([^<]*)</g);
const rects = (html: string) =>
  [...html.matchAll(/<rect class="klods-column-chart[^>]* y="([^"]+)%" width="([^"]+)%" height="([^"]+)%"/g)].map(
    (match) => match.slice(1).map(Number)
  );

describe("amounts up the side", () => {
  it("are round numbers", () => {
    expect(ticksBetween(0, 1890, true)).toEqual([0, 500, 1000, 1500]);
    expect(ticksBetween(-60, 150, true)).toEqual([-50, 0, 50, 100, 150]);
    expect(ticksBetween(150, 183, true)).toEqual([150, 160, 170, 180]);
    expect(ticksBetween(0, 1000, true)).toEqual([0, 200, 400, 600, 800, 1000]);
  });

  it("can be fractions, without a long tail, and reach the top", () => {
    expect(ticksBetween(0, 0.3, false)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(ticksBetween(0, 0.5, false)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5]);
    expect(ticksBetween(0, 1.1, false)).toEqual([0, 0.5, 1]);
  });

  it("are whole when the numbers are", () => {
    expect(ticksBetween(0, 2, true)).toEqual([0, 1, 2]);
    expect(amounts(columnChart({ items: items(1, 2) }).toString())).toEqual(["0", "1", "2"]);
    expect(amounts(columnChart({ items: items(1, 1.5) }).toString())).toEqual(["0", "0.5", "1", "1.5"]);
  });

  it("are never more than six, whatever the size", () => {
    for (const highest of [1e-6, 0.07, 3, 9.99, 123, 1000, 5e7, 1e15]) {
      const ticks = ticksBetween(0, highest, false);
      expect(ticks.length).toBeGreaterThan(2);
      expect(ticks.length).toBeLessThanOrEqual(6);
      expect(ticks[ticks.length - 1]).toBeLessThanOrEqual(highest);
    }
  });

  it("are written by format, and can be left out", () => {
    const html = columnChart({ items: items(20), format: (n) => `€${n}` }).toString();
    expect(amounts(html)).toEqual(["€0", "€5", "€10", "€15", "€20"]);
    expect(words(html)).toEqual(["L0: €20"]);
    const bare = columnChart({ items: items(20), axis: false }).toString();
    expect(bare).not.toContain("klods-chart__axis");
    expect(bare.match(/klods-chart__line[ "]/g)).toHaveLength(1);
  });
});

describe("columnChart", () => {
  it("draws columns up from nothing and down from it", () => {
    const html = columnChart({ items: items(75, -25, 0) }).toString();
    expect(rects(html)).toEqual([
      [0, 76, 75],
      [75, 76, 25],
    ]);
    expect(html.match(/__column--below/g)).toHaveLength(1);
  });

  it("still shows a tiny amount, but nothing for nothing", () => {
    const html = columnChart({ items: items(1e6, 1, -1, 0, null, NaN) }).toString();
    expect(rects(html)).toHaveLength(3);
    expect(rects(html)[1]![2]).toBe(1.5);
    expect(columnChart({ items: [] }).toString()).not.toContain("NaN");
    expect(columnChart({ items: items(0, 0) }).toString()).not.toContain("NaN");
  });

  it("makes room for at least max, and never cuts a column off", () => {
    expect(rects(columnChart({ max: 200, items: items(50) }).toString())).toEqual([[75, 76, 25]]);
    expect(rects(columnChart({ max: 10, items: items(50) }).toString())).toEqual([[0, 76, 100]]);
  });

  it("puts several side by side, with what they are", () => {
    const html = columnChart({
      series: [{ label: "In" }, { label: "Out", color: "rest" }],
      items: [
        { label: "May", value: [4, 2] },
        { label: "Jun", value: [3, null] },
      ],
    }).toString();
    expect(rects(html).map(([, width]) => width)).toEqual([35, 35, 35]);
    expect(words(html)).toEqual(["May: In 4, Out 2", "Jun: In 3"]);
    expect(all(html, /klods-chart-color-(\w+)/g)).toEqual(["1", "rest", "1", "rest", "1"]);
    expect(html).toContain('<ul class="klods-chart__legend"><li><svg class="klods-chart__key"');
  });

  it("only has a legend for series with a label", () => {
    const legend = (series: ChartSeries[]) =>
      [columnChart, lineChart].map((chart) => {
        const html = chart({ series, items: [{ label: "May", value: [4, 2] }] }).toString();
        return [html.match(/<ul class="klods-chart__legend">.*?<\/ul>/)?.[0], words(html)[0]] as const;
      });
    for (const series of [[], [{ color: 2 }, { color: "rest" }], [{ label: "" }, {}]] as ChartSeries[][]) {
      for (const shown of legend(series)) expect(shown).toEqual([undefined, "May: 4, 2"]);
    }
    for (const [list, said] of legend([{}, { label: "Out", color: "rest" }])) {
      expect(list!.match(/<li>/g)).toHaveLength(1);
      expect(list).toContain("klods-chart-color-rest");
      expect(list).toContain("Out</li>");
      expect(said).toBe("May: 4, Out 2");
    }
  });

  it("lines up an item without all of its numbers", () => {
    const series = [{ label: "In" }, { label: "Out" }];
    const html = columnChart({
      series,
      items: [
        { label: "a", value: [4, 2] },
        { label: "b", value: [3] },
        { label: "c", value: 1 },
      ],
    }).toString();
    expect(rects(html).map(([, width]) => width)).toEqual([35, 35, 35, 35]);
  });

  it("still has columns when there are many side by side", () => {
    for (const count of [1, 5, 14, 40]) {
      const html = columnChart({ items: [{ label: "a", value: Array.from({ length: count }, () => 1) }] }).toString();
      expect(rects(html)).toHaveLength(count);
      for (const [, width] of rects(html)) expect(width).toBeGreaterThan(0);
    }
  });

  it("uses its color for a single one of the series, unless that has its own", () => {
    const colors = (color?: "danger") =>
      all(
        columnChart({ color: 5, series: [{ label: "A", color }], items: items(1) }).toString(),
        /klods-chart-color-(\w+)/g
      );
    expect(colors()).toEqual(["5", "5"]);
    expect(colors("danger")).toEqual(["danger", "danger"]);
  });

  it("can have links, one that's shown, notes and colors", () => {
    const html = columnChart({
      label: "Spending",
      id: "c",
      items: [
        {
          label: "Jan",
          name: "January",
          note: 2026,
          value: 3,
          amount: "€3",
          href: "/jan",
          current: true,
          "data-id": 1,
        },
        { label: "Feb", value: 2, color: "danger" },
      ],
    }).toString();
    expect(html).toMatch(/^<div id="c" class="klods-chart klods-column-chart">/);
    expect(html).toContain('<ul class="klods-chart__items" aria-label="Spending">');
    expect(html).toContain('<li><a href="/jan" data-id="1" class="klods-chart__item" aria-current="true">');
    expect(html).toContain('<span class="klods-chart__note">2026</span>');
    expect(html).toContain("klods-chart-color-danger");
    expect(words(html)).toEqual(["January: €3", "Feb: 2"]);
  });

  it("shortens names, but not numbers", () => {
    const label = (text: string | number) => columnChart({ items: [{ label: text, value: 1 }] }).toString();
    expect(label("Jan")).toContain('J<span class="klods-chart__rest">an</span>');
    expect(label("Økt")).toContain('Ø<span class="klods-chart__rest">kt</span>');
    for (const text of [2026, "12", "A", "1 Jun"]) expect(label(text)).not.toContain("klods-chart__rest");
  });

  it("shortens all names as soon as the longest needs it", () => {
    const kinds = (...labels: string[]) =>
      all(
        columnChart({ items: labels.map((label) => ({ label, value: 1 })) }).toString(),
        /class="klods-chart__rest([^"]*)"/g
      );
    expect(kinds("May", "June")).toEqual(["", ""]);
    expect(kinds("May", "April")).toEqual([" klods-chart__rest--medium", " klods-chart__rest--medium"]);
    expect(kinds("Monday", "Tuesday")).toEqual([" klods-chart__rest--long", " klods-chart__rest--long"]);
  });

  it("has no inline styles, which some sites don't allow", () => {
    for (const chart of [columnChart({ items: items(1, -2) }), lineChart({ items: items(1, -2) })]) {
      expect(chart.toString()).not.toContain("style=");
    }
  });
});

describe("lineChart", () => {
  const line = (html: string) => all(html, /klods-line-chart__line[^>]* d="([^"]*)"/g);
  const dots = (html: string) => html.match(/__dot--shown/g)?.length ?? 0;

  it("draws a curve that never goes past the numbers", () => {
    const path = curve([
      [0, 10],
      [10, 50],
      [20, 48],
      [30, 90],
      [40, 90],
    ]);
    const heights = [...path.matchAll(/[\d.]+ ([\d.]+)/g)].map((match) => Number(match[1]));
    // Each curve has two points that pull it, and where it ends
    for (let i = 1; i < heights.length; i += 3) {
      const [from, a, b, to] = heights.slice(i - 1, i + 3) as [number, number, number, number];
      for (const pull of [a, b]) {
        expect(pull).toBeGreaterThanOrEqual(Math.min(from, to));
        expect(pull).toBeLessThanOrEqual(Math.max(from, to));
      }
    }
  });

  it("goes through the middle of each item, and ends in a dot", () => {
    const html = lineChart({ items: items(0, 10) }).toString();
    expect(line(html)[0]).toMatch(/^M 25 100 C .* 75 0$/);
    expect(dots(html)).toBe(1);
    expect(html).toContain('<div class="klods-chart__ends" aria-hidden="true"><span>L0</span><span>L1</span></div>');
  });

  it("is level in between, with steps", () => {
    expect(line(lineChart({ steps: true, items: items(0, 5, 10) }).toString())[0]).toBe(
      "M 16.67 100 H 50 V 50 H 83.33 V 0"
    );
  });

  it("has gaps where there's nothing, and dots for numbers on their own", () => {
    const html = lineChart({ items: items(1, null, 3, 4, null) }).toString();
    expect(line(html)[0]!.match(/M/g)).toHaveLength(2);
    expect(dots(html)).toBe(2);
    expect(words(html)[1]).toBe("L1");
    expect(lineChart({ items: [] }).toString()).not.toMatch(/NaN|Infinity/);
  });

  it("can have several lines, with the first on top", () => {
    const html = lineChart({
      series: [{ label: "Now" }, { label: "Usually", dashed: true, color: "rest" }],
      items: [
        { label: "1", value: [1, 2] },
        { label: "2", value: [null, 3] },
        { label: "3", value: [null, 4] },
      ],
    }).toString();
    const plot = html.slice(html.indexOf("klods-chart__plot"));
    expect(all(plot, /__line (?:klods-line-chart__line--dashed )?klods-chart-color-(\w+)/g)).toEqual(["rest", "1"]);
    // The dashed one doesn't end in a dot
    expect(dots(html)).toBe(1);
  });

  it("is another color below zero, if you say so", () => {
    const html = lineChart({ belowZero: "danger", items: items(10, -10) }).toString();
    expect(line(html)).toHaveLength(2);
    expect(line(html)[0]).toBe(line(html)[1]);
    expect(html).toContain('viewBox="-50 51 200 99"');
    expect(html).toContain('__dot--shown klods-chart-color-danger"');
    expect(line(lineChart({ belowZero: "danger", items: items(10, 5) }).toString())).toHaveLength(1);
  });

  it("is all in that color when 0 is above the chart", () => {
    const html = lineChart({ min: -20, belowZero: "danger", items: items(-10, -4, -4) }).toString();
    expect(line(html)).toHaveLength(1);
    expect(new Set(all(html, /klods-chart-color-(\w+)/g))).toEqual(new Set(["danger"]));
  });

  it("uses its colors for a single one of the series", () => {
    const html = lineChart({
      color: 5,
      belowZero: "danger",
      series: [{ label: "A" }],
      items: items(5, -5),
    }).toString();
    expect(html).toContain('__dot--shown klods-chart-color-danger"');
    expect(new Set(all(html, /klods-chart-color-(\w+)/g))).toEqual(new Set(["5", "danger"]));
  });

  it("can start somewhere else than 0", () => {
    const html = lineChart({ min: 150, items: items(152, 183) }).toString();
    expect(amounts(html)).toEqual(["150", "160", "170", "180"]);
    expect(html).not.toContain("klods-chart__line--zero");
    expect(amounts(lineChart({ min: 150, items: items(140, 160) }).toString())[0]).toBe("140");
  });
});

describe("sparkline", () => {
  it("is a line with a dot at the end, hidden unless it's described", () => {
    const html = sparkline({ values: [0, 10], id: "s" }).toString();
    expect(html).toMatch(
      /^<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" id="s" class="klods-sparkline">/
    );
    expect(html).toContain('d="M 100 10 h 0"');
    expect(html).not.toContain("__zero");
    expect(sparkline({ values: [1], label: "Going up" }).toString()).toContain('role="img" aria-label="Going up"');
  });

  it("marks nothing when it's crossed, and can change color there", () => {
    const html = sparkline({ values: [5, -5], belowZero: "danger" }).toString();
    expect(html).toContain('class="klods-sparkline__zero" d="M 0 50 H 100"');
    expect(html).toContain('klods-sparkline__end klods-chart-color-danger"');
  });

  it("is all in the other color when 0 is above the drawing", () => {
    const html = sparkline({ values: [-9, -8, -8.5], min: -10, belowZero: "danger" }).toString();
    expect(html).not.toMatch(/height="-/);
    expect(new Set(all(html, /klods-chart-color-(\w+)/g))).toEqual(new Set(["danger"]));
  });

  it("copes with one number, none, or all the same", () => {
    for (const values of [[], [null], [3], [0, 0], [NaN, 2]]) {
      expect(sparkline({ values }).toString()).not.toMatch(/NaN|Infinity|undefined/);
    }
    expect(sparkline({ values: [0, 0] }).toString()).toContain("M 0 50");
  });
});
