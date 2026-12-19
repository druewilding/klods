import { describe, expect, it } from "vitest";

import { progress } from "../src/index.js";

describe("progress", () => {
  it("renders a progress element with no value, so it's indeterminate", () => {
    expect(progress().toString()).toBe('<progress class="klods-progress"></progress>');
  });

  it("sets value, max and the label", () => {
    expect(progress({ value: 4, max: 70, label: "Step 4 of 70" }).toString()).toBe(
      '<progress value="4" max="70" aria-label="Step 4 of 70" class="klods-progress"></progress>'
    );
  });

  it("keeps a value of 0", () => {
    expect(progress({ value: 0 }).toString()).toBe('<progress value="0" class="klods-progress"></progress>');
  });

  it("adds the variant's class, except for default", () => {
    expect(progress({ variant: "success", value: 1 }).toString()).toBe(
      '<progress value="1" class="klods-progress klods-progress--success"></progress>'
    );
    expect(progress({ variant: "default" }).toString()).toBe('<progress class="klods-progress"></progress>');
  });

  it("keeps extra classes, attributes and fallback text", () => {
    expect(progress({ class: "x", id: "p", value: 0.4 }, "40%").toString()).toBe(
      '<progress id="p" value="0.4" class="klods-progress x">40%</progress>'
    );
  });
});
