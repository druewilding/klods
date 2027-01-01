import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { copyButton, copyText } from "../src/index.js";

const writeText = vi.fn();
const execCommand = vi.fn();

// The plain JavaScript in klods-css does the same, so it gets the same tests
const plain = {} as { klods: { copyText: typeof copyText } };
const here = dirname(fileURLToPath(import.meta.url));
new Function("globalThis", readFileSync(join(here, "../../klods-css/src/klods.js"), "utf8"))(plain);

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = "";
  writeText.mockReset().mockResolvedValue(undefined);
  execCommand.mockReset().mockReturnValue(false);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  document.execCommand = execCommand;
});

afterEach(() => {
  vi.useRealTimers();
});

const state = (buttonEl: HTMLElement) => buttonEl.getAttribute("data-copy-state");
const said = () => document.querySelector("[role=status]")?.textContent;

describe.each([
  ["klods-js", copyText],
  ["klods.js", plain.klods.copyText],
])("copyText in %s", (_name, copy) => {
  it("copies the text, and says so for a moment", async () => {
    const buttonEl = copyButton({ text: "npm i klods-js" }, "Copy command").render(document.body);
    expect(await copy(buttonEl)).toBe(true);
    expect(writeText).toHaveBeenCalledWith("npm i klods-js");
    expect(state(buttonEl)).toBe("copied");
    vi.advanceTimersByTime(100);
    expect(said()).toBe("Copied");
    vi.advanceTimersByTime(2000);
    expect(state(buttonEl)).toBeNull();
  });

  it("starts the moment again when it's pressed again", async () => {
    const buttonEl = copyButton({ text: "yarn" }).render(document.body);
    await copy(buttonEl);
    vi.advanceTimersByTime(1500);
    await copy(buttonEl);
    vi.advanceTimersByTime(1500);
    expect(state(buttonEl)).toBe("copied");
    expect(document.querySelectorAll("[role=status]")).toHaveLength(1);
  });

  it("copies from something on the page, or what's typed in a field", async () => {
    document.body.innerHTML = '<pre id="code"><code>knit <b>2</b></code></pre><input id="field">';
    (document.getElementById("field") as HTMLInputElement).value = "purl 2";
    await copy(copyButton({ from: "code" }).render(document.body));
    await copy(copyButton({ from: "field" }).render(document.body));
    expect(writeText.mock.calls).toEqual([["knit 2"], ["purl 2"]]);
  });

  it("tries the older way when there's no clipboard, as without HTTPS", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    let selected: string | undefined;
    execCommand.mockImplementation(() => {
      selected = document.querySelector("textarea")?.value;
      return true;
    });
    const buttonEl = copyButton({ text: "yarn" }).render(document.body);
    expect(await copy(buttonEl)).toBe(true);
    expect(selected).toBe("yarn");
    expect(document.querySelector("textarea")).toBeNull();
    expect(state(buttonEl)).toBe("copied");
  });

  it("selects the text when it can't copy", async () => {
    writeText.mockRejectedValue(new Error("Not allowed"));
    document.body.innerHTML = '<pre id="code">knit 2</pre>';
    const buttonEl = copyButton({ from: "code" }).render(document.body);
    expect(await copy(buttonEl)).toBe(false);
    expect(state(buttonEl)).toBe("failed");
    expect(String(getSelection())).toBe("knit 2");
    vi.advanceTimersByTime(100);
    expect(said()).toBe("Selected, now copy it");
  });

  it("says it from inside an open dialog, as the page behind it is out of reach", async () => {
    document.body.innerHTML = "<dialog open></dialog>";
    const dialog = document.querySelector("dialog")!;
    await copy(copyButton({ text: "yarn" }).render(dialog));
    expect(dialog.querySelector("[role=status]")).not.toBeNull();
  });

  it("does nothing when what it copies from isn't there", async () => {
    const buttonEl = copyButton({ from: "nowhere" }).render(document.body);
    expect(await copy(buttonEl)).toBe(false);
    expect(state(buttonEl)).toBeNull();
  });
});

describe("copyButton", () => {
  it("is a button that copies when it's pressed, after an onClick of your own", async () => {
    const onClick = vi.fn();
    const buttonEl = copyButton({ text: "yarn", size: "small", class: "mine", onClick }, "Copy it").render(
      document.body
    );
    expect(buttonEl.getAttribute("type")).toBe("button");
    expect(buttonEl.className).toBe("klods-button klods-button--sm klods-copy-button mine");
    buttonEl.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(onClick).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith("yarn");
  });

  it("keeps the other words out of the button's name", () => {
    const buttonEl = copyButton({ text: "yarn", copiedLabel: "Kopieret" }, "Kopiér").render();
    buttonEl.querySelectorAll("[aria-hidden]").forEach((hidden) => hidden.remove());
    expect(buttonEl.textContent).toBe("Kopiér");
  });

  it("can be only an icon, with a name", () => {
    const html = copyButton({ text: "yarn", iconOnly: true }).toString();
    expect(html).toContain('aria-label="Copy"');
    expect(html).toContain("<svg");
    expect(html).toContain('<span class="klods-sr-only">Copied</span>');
    expect(copyButton({ text: "yarn", iconOnly: true, "aria-label": "Copy link" }).toString()).toContain(
      'aria-label="Copy link"'
    );
  });
});
