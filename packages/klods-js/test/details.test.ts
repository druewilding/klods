import { describe, expect, it } from "vitest";

import { details, summary } from "../src/index.js";

describe("details", () => {
  it("renders a details element, open or not", () => {
    expect(details(summary("More")).toString()).toBe(
      '<details class="klods-details"><summary>More</summary></details>'
    );
    expect(details({ open: true }).toString()).toBe('<details open class="klods-details"></details>');
  });

  it("adds a class for the quieter kinds", () => {
    expect(details({ variant: "button" }).toString()).toBe(
      '<details class="klods-details klods-details--button"></details>'
    );
    expect(details({ variant: "plain" }).toString()).toContain("klods-details--plain");
    expect(details({ variant: "default" }).toString()).toBe('<details class="klods-details"></details>');
  });
});
