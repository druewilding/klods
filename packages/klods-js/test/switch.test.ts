import { describe, expect, it } from "vitest";

import { switchInput } from "../src/index.js";

const html = (input = "", modifier = "") =>
  `<label class="klods-switch${modifier}"><input type="checkbox" class="klods-switch__input" role="switch"${input} /><span class="klods-switch__track"></span><span class="klods-switch__label">Sound</span></label>`;

describe("switchInput", () => {
  // The CSS draws the track from the input just before it
  it("renders a checkbox with the switch role, then the track and the label", () => {
    expect(switchInput({ label: "Sound" }).toString()).toBe(html());
  });

  it("can start on, or be disabled", () => {
    expect(switchInput({ label: "Sound", checked: true }).toString()).toBe(html(" checked"));
    expect(switchInput({ label: "Sound", disabled: true }).toString()).toBe(html(" disabled"));
  });

  it("passes on its name and value", () => {
    expect(switchInput({ label: "Sound", name: "sound", value: "on" }).toString()).toBe(
      html(' name="sound" value="on"')
    );
  });

  it("adds the reverse modifier", () => {
    expect(switchInput({ label: "Sound", reverse: true }).toString()).toBe(html("", " klods-switch--reverse"));
  });
});
