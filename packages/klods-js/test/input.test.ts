import { describe, expect, it, vi } from "vitest";

import { input } from "../src/index.js";

function typeInto(control: HTMLInputElement, value: string) {
  control.value = value;
  control.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("input", () => {
  it("renders an input with the base class", () => {
    expect(input({ id: "name", type: "text" }).toString()).toBe('<input type="text" id="name" class="klods-input" />');
  });

  it.each(["text", "search", "number", undefined] as const)("runs oninput when the type is %s", (type) => {
    const oninput = vi.fn();
    const control = input({ type, oninput }).render() as HTMLInputElement;
    typeInto(control, "42");
    expect(oninput).toHaveBeenCalledTimes(1);
    expect(oninput.mock.calls[0]?.[0].target).toBe(control);
  });

  // These two have an oninput of their own, which has to run as well
  it("runs oninput on a range, and updates its output", () => {
    const oninput = vi.fn();
    const wrapper = input({ type: "range", oninput }).render() as HTMLElement;
    typeInto(wrapper.querySelector("input")!, "70");
    expect(oninput).toHaveBeenCalledTimes(1);
    expect(wrapper.querySelector("output")!.textContent).toBe("70");
  });

  it("runs oninput on a color, and updates its hex value", () => {
    const oninput = vi.fn();
    const wrapper = input({ type: "color", oninput }).render() as HTMLElement;
    typeInto(wrapper.querySelector<HTMLInputElement>('[type="color"]')!, "#ff8800");
    expect(oninput).toHaveBeenCalledTimes(1);
    expect(wrapper.querySelector<HTMLInputElement>(".klods-color-hex")!.value).toBe("#ff8800");
  });
});
