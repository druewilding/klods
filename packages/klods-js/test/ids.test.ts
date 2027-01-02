import { describe, expect, it } from "vitest";

import { slugId } from "../src/components/_utils.js";
import { field, input } from "../src/index.js";

describe("ids made from labels", () => {
  it("are the label's letters and numbers", () => {
    expect(slugId("x", " Email address (2)! ")).toBe("x-email-address-2");
  });

  it("keep the letters of every language", () => {
    const ids = ["Ærø", "Årø", "Ørø", "Café", "Имя", "नाम", "名前"].map((label) => slugId("x", label));
    expect(ids).toEqual(["x-ærø", "x-årø", "x-ørø", "x-café", "x-имя", "x-नाम", "x-名前"]);
    const html = field({ label: "Årø", help: "An island" }, (id) => input({ id })).toString();
    expect(html).toContain('for="klods-field-årø"');
    expect(html).toContain('id="klods-field-årø"');
  });

  it("are a code when there are no letters or numbers", () => {
    expect(["🌱", "!", ""].map((label) => slugId("x", label))).toEqual(["x-4lz5e", "x-3t1i", "x-45h"]);
  });
});
