import { fileURLToPath } from "node:url";

import { compile } from "sass";
import { describe, expect, it } from "vitest";

const css = compile(fileURLToPath(new URL("../../../packages/klods-css/src/klods.scss", import.meta.url))).css;

// The value of a token inside one theme's rule
function themeToken(theme: string, token: string): string | undefined {
  const rule = css.split(`[data-theme=${theme}] {`)[1]?.split("}")[0] ?? "";
  return rule.match(new RegExp(`${token}:\\s*([^;]+);`))?.[1];
}

describe("playful theme", () => {
  // Linux has no Comic Sans, nor do iPhones and iPads
  it("falls back to Comic Neue, then Chalkboard, before a plain font", () => {
    expect(themeToken("playful", "--klods-font-sans")).toBe(
      '"Comic Sans MS", "Comic Sans", "Comic Neue", "Chalkboard SE", ui-rounded, system-ui, sans-serif'
    );
  });
});
