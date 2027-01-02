import { existsSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";

import { landing } from "../src/landing.js";
import { shell } from "../src/shell.js";
import { themeLink } from "../src/site-header.js";

describe("the landing page", () => {
  it("has every picture it shows", () => {
    const pictures = [
      ...landing()
        .toString()
        .matchAll(/src="\.\/([^"]+)"/g),
    ].map(([, file = ""]) => file);
    expect(pictures.length).toBeGreaterThan(5);
    for (const file of pictures) expect(existsSync(join(__dirname, "../public", file)), file).toBe(true);
  });

  // landing-main.ts sends an old link, like /klods/#charts, on to the docs,
  // unless the landing page has something with that id itself
  it("has no id that the docs have too", () => {
    const ids = (html: string) => [...html.matchAll(/ id="([^"]+)"/g)].map(([, id = ""]) => id);
    const docs = new Set(ids(shell().toString()));
    expect(docs).toContain("charts");
    expect(ids(landing().toString()).filter((id) => docs.has(id))).toEqual([]);
  });

  it("puts the theme before the section in a link", () => {
    expect(themeLink("./docs/#bars", "dark").href).toBe("./docs/?theme=dark#bars");
    expect(themeLink("./docs/", "dark").href).toBe("./docs/?theme=dark");
    expect(themeLink("./docs/#bars").href).toBe("./docs/#bars");
  });
});
