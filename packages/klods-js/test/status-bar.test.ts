import { describe, expect, it } from "vitest";

import { spinner, statusBar, statusBarItem } from "../src/index.js";

describe("statusBar", () => {
  it("renders a bar with its items", () => {
    expect(statusBar({ class: "x" }, statusBarItem("main")).toString()).toBe(
      '<div class="klods-status-bar x"><span class="klods-status-bar__item"><span class="klods-status-bar__text">main</span></span></div>'
    );
  });

  it("puts an icon before the text", () => {
    expect(statusBarItem({ icon: spinner() }, "Pushing…").toString()).toBe(
      '<span class="klods-status-bar__item"><span class="klods-status-bar__icon"><span aria-hidden="true" class="klods-spinner"></span></span><span class="klods-status-bar__text">Pushing…</span></span>'
    );
  });

  it("can be a button, which can be disabled", () => {
    expect(statusBarItem({ button: true, disabled: true }, "Nothing yet").toString()).toBe(
      '<button type="button" disabled class="klods-status-bar__item klods-status-bar__item--button"><span class="klods-status-bar__text">Nothing yet</span></button>'
    );
  });

  it("can take up the room that's left", () => {
    expect(statusBarItem({ grow: true }, "Done").toString()).toMatch(
      /^<span class="klods-status-bar__item klods-status-bar__item--grow">/
    );
  });
});
