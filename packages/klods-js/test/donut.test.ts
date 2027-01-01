import { describe, expect, it } from "vitest";

import { barList, chartList, chartPair, donut, stat } from "../src/index.js";

const part = (label: string, value: number) => ({ label, value });
const paths = (html: string) => [...html.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]!);
const starts = (html: string) => paths(html).map((path) => path.match(/^M (\S+ \S+)/)![1]);

describe("donut", () => {
  it("draws slices clockwise from the top, in proportion", () => {
    const html = donut({ items: [part("A", 50), part("B", 25), part("C", 25)] }).toString();
    expect(starts(html)).toEqual(["100 16", "100 184", "16 100"]);
    expect(paths(html).map((path) => path.match(/A 84 84 0 (\d)/)![1])).toEqual(["0", "0", "0"]);
    const big = donut({ items: [part("A", 75), part("B", 25)] }).toString();
    expect(paths(big)[0]).toContain("A 84 84 0 1 1");
  });

  it("goes all the way round for one part, in two halves", () => {
    const [path, ...others] = paths(donut({ items: [part("A", 5), part("B", 0), part("C", -10)] }).toString());
    expect(path).toBe("M 100 16 A 84 84 0 0 1 100 184 A 84 84 0 0 1 100 16");
    expect(others).toEqual([]);
  });

  it("still draws a tiny part next to a huge one", () => {
    for (const path of paths(donut({ items: [part("A", 1e12), part("B", 1)] }).toString())) {
      expect(path.match(/^M (\S+ \S+)/)![1]).not.toBe(path.match(/(\S+ \S+)$/)![1]);
    }
  });

  it("is an empty ring when there's nothing to share out", () => {
    for (const items of [[], [part("A", 0)], [part("A", NaN)]]) {
      const html = donut({ items }).toString();
      expect(html).toContain("klods-donut__slice--empty");
      expect(paths(html)).toHaveLength(1);
    }
  });

  it("colors parts in order, and the eighth on as the rest, like its list", () => {
    const items = Array.from({ length: 9 }, (_, i) => part(`P${i}`, i === 1 ? 0 : 1));
    const colors = (html: string) => [...html.matchAll(/klods-chart-color-(\w+)/g)].map((match) => match[1]);
    expect(colors(chartList({ items }).toString())).toEqual(["1", "2", "3", "4", "5", "6", "7", "rest", "rest"]);
    // One with nothing isn't drawn, but the others keep their colors
    expect(colors(donut({ items }).toString())).toEqual(["1", "3", "4", "5", "6", "7", "rest", "rest"]);
  });

  it("says what each slice is when you point at it", () => {
    const html = donut({ items: [{ ...part("Groceries", 399), amount: "€399" }, part("Stamps", 1)] }).toString();
    expect(html).toContain("<title>Groceries: €399 (100%)</title>");
    expect(html).toContain("<title>Stamps: 1 (&lt;1%)</title>");
    expect(donut({ items: [{ ...part("Done", 1), amount: "80%" }] }).toString()).toContain("<title>Done: 80%</title>");
  });

  it("makes slices links, which Tab skips, as the list has them too", () => {
    const html = donut({ items: [{ ...part("A", 1), href: "/a", note: "x", "data-id": "1" }] }).toString();
    expect(html).toContain('<a href="/a" data-id="1" tabindex="-1"><path class="klods-donut__slice');
    expect(html).not.toContain("note");
  });

  it("is hidden from screen readers, unless it's described", () => {
    expect(donut({ items: [] }).toString()).toContain('aria-hidden="true" class="klods-donut__ring"');
    const html = donut({ items: [], label: "All done" }).toString();
    expect(html).toContain('role="img" aria-label="All done" class="klods-donut__ring"');
    expect(html).not.toContain("aria-hidden");
  });

  it("puts what's inside in the middle", () => {
    expect(donut({ items: [], id: "d" }, "80%").toString()).toMatch(
      /^<div id="d" class="klods-donut">.*<div class="klods-donut__middle">80%<\/div><\/div>$/
    );
    expect(donut({ items: [] }).toString()).not.toContain("middle");
  });

  it("makes room for a long amount", () => {
    const spent = (amount: string) => donut({ items: [] }, stat({ label: "Spent" }, amount)).toString();
    expect(spent("€1,240.00")).not.toContain("klods-donut--long");
    expect(spent("12.345,67 kr.")).toContain('class="klods-donut klods-donut--long"');
  });
});

describe("chartList", () => {
  it("renders a spot of color, a name and an amount on each row", () => {
    expect(chartList({ "aria-label": "Yarn", items: [{ label: "Wool", value: 3 }] }).toString()).toBe(
      '<ul aria-label="Yarn" class="klods-chart-list"><li><div class="klods-chart-list__row"><span class="klods-chart-list__key klods-chart-color-1"></span><span class="klods-chart-list__label"><span class="klods-chart-list__name">Wool</span></span><span class="klods-chart-list__amount">3</span></div></li></ul>'
    );
  });

  it("can have links, notes and colors", () => {
    const html = chartList({
      items: [{ label: "Wool", value: 3, href: "/wool", note: "Blue", color: "rest", "data-id": "1" }],
    }).toString();
    expect(html).toContain('<li><a href="/wool" data-id="1" class="klods-chart-list__row">');
    expect(html).toContain("klods-chart-color-rest");
    expect(html).toContain('<span class="klods-chart-list__note">Blue</span>');
  });
});

describe("chartPair", () => {
  it("takes a donut and either kind of list, with the same items", () => {
    const items = [{ label: "Wool", value: 3, amount: "3 balls" }];
    const html = chartPair([donut({ items }), chartList({ items }), barList({ items })]).toString();
    expect(html).toMatch(/^<div class="klods-chart-pair"><div class="klods-donut">/);
  });
});
