import { describe, expect, it } from "vitest";

import { switchButton, switchInput } from "../src/index.js";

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

const noteParts = (base: string) =>
  `<span class="klods-switch__track"></span><span class="klods-switch__label"><span id="${base}-label">Sound</span><span id="${base}-note" class="klods-switch__note">When you win</span></span>`;

describe("a switch's note", () => {
  it("describes the input, and isn't part of its name", () => {
    expect(switchInput({ label: "Sound", note: "When you win" }).toString()).toBe(
      `<label class="klods-switch"><input type="checkbox" class="klods-switch__input" role="switch" aria-labelledby="klods-switch-sound-label" aria-describedby="klods-switch-sound-note" />${noteParts("klods-switch-sound")}</label>`
    );
  });

  it("isn't there when it's empty", () => {
    for (const note of [null, false, true, "", [], [null, ""]]) {
      expect(switchInput({ label: "Sound", note }).toString()).toBe(html());
    }
    expect(switchInput({ label: "Sound", note: 0 }).toString()).toContain('class="klods-switch__note">0<');
  });

  it("makes its ids from the switch's own, when it has one", () => {
    expect(switchButton({ label: "Sound", note: "When you win", id: "sfx" }).toString()).toBe(
      `<button type="submit" role="switch" aria-checked="false" aria-labelledby="sfx-label" aria-describedby="sfx-note" id="sfx" class="klods-switch">${noteParts("sfx")}</button>`
    );
  });
});

describe("switchButton", () => {
  const button = (checked: string, attrs = "", modifier = "") =>
    `<button type="submit" role="switch" aria-checked="${checked}"${attrs} class="klods-switch${modifier}"><span class="klods-switch__track"></span><span class="klods-switch__label">Sound</span></button>`;

  it("renders a submit button with the switch role, which says whether it's on", () => {
    expect(switchButton({ label: "Sound" }).toString()).toBe(button("false"));
    expect(switchButton({ label: "Sound", checked: true }).toString()).toBe(button("true"));
  });

  it("passes on its name, value and disabled, and can be reversed", () => {
    expect(switchButton({ label: "Sound", name: "sound", value: "on", disabled: true, reverse: true }).toString()).toBe(
      button("false", ' name="sound" value="on" disabled', " klods-switch--reverse")
    );
  });

  it("can be an ordinary button, for a script", () => {
    expect(switchButton({ label: "Sound", type: "button" }).toString()).toContain('<button type="button"');
  });
});
