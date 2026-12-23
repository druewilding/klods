import { describe, expect, it } from "vitest";

import { DEMO_SOURCE, DEMO_THEMES, demoSource, freshLines, runDemo, STEPS } from "../src/landing-build.js";
import { demoApp } from "../src/landing-demo/demo-app.js";

const versions = Array.from({ length: STEPS + 1 }, (_, shown) => demoSource(shown));

describe("the landing page's demo putting itself together", () => {
  it("shows the demo's outermost div, without its indent or the imports", () => {
    expect(DEMO_SOURCE.startsWith("div([\n  toolbar([")).toBe(true);
    expect(DEMO_SOURCE).not.toContain("import");
  });

  it("starts with an empty app, and ends with the whole file", () => {
    expect(versions[0]).toBe("div([]);");
    expect(versions.at(-1)).toBe(DEMO_SOURCE);
    expect(STEPS).toBe(14);
  });

  it("makes the same demo as the file, when it's all there", () => {
    expect(runDemo(DEMO_SOURCE).toString()).toBe(demoApp().toString());
  });

  it("adds one whole piece at a time, and each version runs", () => {
    for (const [i, source] of versions.entries()) {
      expect(() => runDemo(source).toString(), source).not.toThrow();
      if (i === 0) continue;
      const before = versions[i - 1] ?? "";
      expect(source.length).toBeGreaterThan(before.length);
      // The brackets always match
      for (const [open, close] of ["()", "[]", "{}"])
        expect(source.split(open!).length, source).toBe(source.split(close!).length);
    }
  });

  it("gives the finished demo each theme, on its root", () => {
    for (const theme of DEMO_THEMES) {
      const source = demoSource(STEPS, theme);
      expect(source.startsWith(`div({ "data-theme": "${theme}" }, [\n`)).toBe(true);
      expect(runDemo(source).toString()).toContain(`data-theme="${theme}"`);
      expect([...freshLines(DEMO_SOURCE, source)]).toHaveLength(1);
    }
  });

  it("keeps the lines short enough for the code pane", () => {
    for (const source of [...versions, demoSource(STEPS, "brutalist")])
      for (const line of source.split("\n")) expect(line.length, line).toBeLessThanOrEqual(72);
  });
});
