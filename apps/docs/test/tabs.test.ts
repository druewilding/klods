import { fileURLToPath } from "node:url";

import { compile } from "sass";
import { describe, expect, it } from "vitest";

const css = compile(fileURLToPath(new URL("../../../packages/klods-css/src/klods.scss", import.meta.url))).css;

// The declarations inside a rule, without whitespace
function rule(selector: string): string[] {
  const body = css.split(`${selector} {`)[1]?.split("}")[0] ?? "";
  return body
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean);
}

describe("tabs", () => {
  // The list scrolls sideways, and a scrolling box cuts off anything drawn
  // outside its padding, so the active tab's underline has to stay inside it
  it("scrolls the tab list sideways", () => {
    expect(rule(".klods-tabs__list")).toContain("overflow-x: auto");
  });

  it("draws the line under the tabs inside the list, not as a border", () => {
    const list = rule(".klods-tabs__list");
    expect(list).toContain("box-shadow: inset 0 -2px 0 var(--klods-color-border)");
    expect(list.some((declaration) => declaration.startsWith("border"))).toBe(false);
  });

  it("keeps the active tab's underline inside the list", () => {
    expect(rule(".klods-tabs__tab::after")).toContain("bottom: 0");
  });
});
