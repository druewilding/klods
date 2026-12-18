import { existsSync, readFileSync } from "node:fs";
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
  it("uses Comic Neue, then Comic Sans or Chalkboard while it loads", () => {
    expect(themeToken("playful", "--klods-font-sans")).toBe(
      '"Comic Neue", "Comic Sans MS", "Comic Sans", "Chalkboard SE", ui-rounded, system-ui, sans-serif'
    );
  });

  // Relative to klods.css, so it works from a CDN and from npm alike
  it("ships Comic Neue in regular, bold and both in italic", () => {
    const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
    const sources = faces.map((face) => face.match(/url\("([^"]+)"\)/)?.[1]);
    expect(sources).toEqual([
      "fonts/comic-neue-400.woff2",
      "fonts/comic-neue-400-italic.woff2",
      "fonts/comic-neue-700.woff2",
      "fonts/comic-neue-700-italic.woff2",
    ]);
    for (const source of sources) {
      expect(existsSync(fileURLToPath(new URL(`../../../packages/klods-css/src/${source}`, import.meta.url)))).toBe(
        true
      );
    }
  });
});

describe("component tokens", () => {
  // Every theme sets them all, so the light theme's rule has them all. The
  // colors, like --klods-color-link and --klods-code-keyword, aren't one
  // component's.
  const rule = css.split("[data-theme=light] {")[1]?.split("}")[0] ?? "";
  const tokens = [...rule.matchAll(/(--klods-[\w-]+):/g)]
    .map((match) => match[1]!)
    .filter((token) => !/^--klods-(color|code)-/.test(token));

  it("are all listed on the Themes page", () => {
    const themesPage = readFileSync(fileURLToPath(new URL("../src/pages/themes.ts", import.meta.url)), "utf8");
    expect(tokens).toContain("--klods-toolbar-count-size");
    expect(tokens.filter((token) => !themesPage.includes(`${token}:`))).toEqual([]);
  });

  it.each(["light", "dark", "playful", "brutalist"])("include the toolbar's, in the %s theme", (theme) => {
    expect(themeToken(theme, "--klods-toolbar-count-size")).toBe("1rem");
    expect(themeToken(theme, "--klods-toolbar-label-size")).toBe("0.6875rem");
  });
});
