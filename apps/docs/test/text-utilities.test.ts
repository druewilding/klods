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

describe("text utilities", () => {
  it("keeps klods-nowrap on one line", () => {
    expect(rule(".klods-nowrap")).toEqual(["white-space: nowrap"]);
  });

  it.each([1, 2, 3])("cuts klods-line-clamp-%i off after that many lines", (lines) => {
    expect(rule(`.klods-line-clamp-${lines}`)).toEqual([
      "display: -webkit-box",
      "-webkit-box-orient: vertical",
      `-webkit-line-clamp: ${lines}`,
      `line-clamp: ${lines}`,
      "overflow: hidden",
    ]);
  });

  it("puts them in the utilities layer", () => {
    const utilities = css.split("@layer klods.utilities {")[1] ?? "";
    expect(utilities).toContain(".klods-nowrap {");
    expect(utilities).toContain(".klods-line-clamp-2 {");
  });
});
