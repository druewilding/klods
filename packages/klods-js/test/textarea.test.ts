import { describe, expect, it } from "vitest";

import { textarea } from "../src/index.js";

describe("textarea", () => {
  it("renders a textarea with the base class", () => {
    expect(textarea().toString()).toBe('<textarea class="klods-textarea"></textarea>');
  });

  // klods-css lets the rows decide the height when there are some
  it("passes rows through", () => {
    expect(textarea({ rows: 2 }).toString()).toBe('<textarea rows="2" class="klods-textarea"></textarea>');
  });

  it("keeps its text as children", () => {
    expect(textarea({ name: "message" }, "Hello").toString()).toBe(
      '<textarea name="message" class="klods-textarea">Hello</textarea>'
    );
  });
});
