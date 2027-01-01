import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";
import { copyIcon } from "../icons.js";
import type { ButtonProps } from "./button.js";
import { button } from "./button.js";

// klods.js, in klods-css, has the same copyText for pages without klods-js, so
// change them together.

/** How long a button says "Copied" for, in milliseconds. */
const SAYS_SO_FOR = 2000;

const timers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

/** Selects everything in a field or another element. */
function selectAll(target: HTMLElement): void {
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    target.focus();
    target.select();
  } else {
    getSelection()?.selectAllChildren(target);
  }
}

/** The way from before `navigator.clipboard`, which is only there on HTTPS and localhost. It copies what's selected. */
function copySelected(): boolean {
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  }
}

/** Copies text that isn't on the page, by putting it there for a moment. */
function copyFromField(text: string, buttonEl: HTMLElement): boolean {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.className = "klods-sr-only";
  // Beside the button, as nothing outside an open dialog can have the focus
  buttonEl.after(field);
  field.select();
  const copied = copySelected();
  field.remove();
  buttonEl.focus();
  return copied;
}

/**
 * Tells screen readers what happened. Changes inside a button aren't always
 * read out, so it's said from the end of the page, or of an open dialog.
 */
function announce(buttonEl: HTMLElement, words: string): void {
  const place = buttonEl.closest("dialog") ?? document.body;
  let status = place.querySelector<HTMLElement>(":scope > [data-copy-status]");
  if (!status) {
    status = document.createElement("div");
    status.className = "klods-sr-only";
    status.setAttribute("role", "status");
    status.setAttribute("data-copy-status", "");
    place.append(status);
  }
  const statusEl = status;
  statusEl.textContent = "";
  // It's only read out if it changes after it's on the page
  setTimeout(() => (statusEl.textContent = words), 100);
}

/**
 * Copies what a `copyButton` is for, and says so on the button for a moment.
 * `copyButton` calls it for you. Call it yourself for a button that came from a
 * server as HTML. The answer is whether it worked.
 */
export async function copyText(buttonEl: HTMLElement): Promise<boolean> {
  const from = buttonEl.getAttribute("data-copy-from");
  const source = from === null ? null : document.getElementById(from);
  const text =
    source instanceof HTMLInputElement || source instanceof HTMLTextAreaElement
      ? source.value
      : (source?.textContent ?? buttonEl.getAttribute("data-copy-text"));
  if (text === null) return false;

  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    if (source) {
      // Left selected if this doesn't work either, ready to copy by hand
      selectAll(source);
      copied = copySelected();
      if (copied) {
        getSelection()?.removeAllRanges();
        buttonEl.focus();
      }
    } else {
      copied = copyFromField(text, buttonEl);
    }
  }

  const state = copied ? "copied" : "failed";
  buttonEl.setAttribute("data-copy-state", state);
  announce(buttonEl, buttonEl.querySelector(`.klods-copy-button__${state}`)?.textContent ?? "");
  clearTimeout(timers.get(buttonEl));
  timers.set(
    buttonEl,
    setTimeout(() => buttonEl.removeAttribute("data-copy-state"), SAYS_SO_FOR)
  );
  return copied;
}

export type CopyButtonProps = Omit<ButtonProps, "type"> & {
  /** The text to copy. */
  text?: string;
  /** Or the `id` of something on the page to copy the text of, like a `codeBlock` or a field. */
  from?: string;
  /** Only shows an icon, and a tick when it's copied. Set an `aria-label` to say what it copies (default: "Copy"). */
  iconOnly?: boolean;
  /** What it says once it's copied (default: "Copied"). */
  copiedLabel?: string;
  /** What it says if it can't copy (default: "Selected, now copy it" with `from`, and "Couldn't copy" with `text`). */
  failedLabel?: string;
};

/**
 * A button that copies some text, and says "Copied" for a moment.
 *
 * @example
 * copyButton({ text: "npm i klods-js" }, "Copy command")
 * copyButton({ from: "my-code" }, "Copy code")
 */
export function copyButton(): KlodsNode;
export function copyButton(children: KlodsChild | KlodsChild[]): KlodsNode;
export function copyButton(
  props: (CopyButtonProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function copyButton(
  a?: (CopyButtonProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<CopyButtonProps & KlodsAttrs>(a, b);
  const {
    text,
    from,
    iconOnly,
    copiedLabel = "Copied",
    failedLabel = from === undefined ? "Couldn't copy" : "Selected, now copy it",
    class: extraClass,
    onClick,
    ...rest
  } = props;

  return button(
    {
      ...(iconOnly ? { "aria-label": "Copy" } : {}),
      ...rest,
      "data-copy-text": text,
      "data-copy-from": from,
      class: mergeClasses(
        "klods-copy-button",
        iconOnly ? "klods-copy-button--icon" : undefined,
        extraClass as KlodsAttrs["class"]
      ),
      onClick: (event: Event) => {
        if (typeof onClick === "function") (onClick as (event: Event) => void)(event);
        void copyText(event.currentTarget as HTMLElement);
      },
    },
    [
      el("span", { class: "klods-copy-button__label" }, children ?? (iconOnly ? copyIcon() : "Copy")),
      // Not part of the button's name, as copyText says them
      el(
        "span",
        { class: "klods-copy-button__copied", "aria-hidden": "true" },
        iconOnly ? el("span", { class: "klods-sr-only" }, copiedLabel) : copiedLabel
      ),
      el("span", { class: "klods-copy-button__failed", "aria-hidden": "true" }, failedLabel),
    ]
  );
}
