import { existsSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";

import { landing } from "../src/landing.js";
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

  it("puts the theme before the section in a link", () => {
    expect(themeLink("./docs/#bars", "dark").href).toBe("./docs/?theme=dark#bars");
    expect(themeLink("./docs/", "dark").href).toBe("./docs/?theme=dark");
    expect(themeLink("./docs/#bars").href).toBe("./docs/#bars");
  });
});
