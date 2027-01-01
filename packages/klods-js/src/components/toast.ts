import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, normalizeArgs } from "../core.js";
import type { ButtonProps } from "./button.js";
import { button } from "./button.js";

// showToast() appends a toast into a .klods-toast-region at the bottom of
// <body>, creating the region on first call. The toast auto-dismisses once
// there's been time to read it, but not while it's being pointed at or has
// focus. Dismissal plays the exit animation then removes the element from the
// DOM.
//
// Nothing outside an open modal dialog can be on top of it, or be clicked. So
// while one is open, toasts go in a region inside it, and any that are left
// when it closes move back out to the page.

export type ToastOptions = {
  /** Visual style. Defaults to "default" (no accent border). */
  variant?: "default" | "info" | "success" | "warning" | "danger";
  /** Auto-dismiss delay in milliseconds. Defaults to 5000, or longer for a long message. Pass 0 to keep indefinitely. */
  duration?: number;
};

/** How to start each toast's wait again, for ones that go by themselves. */
const restarts = new WeakMap<Node, () => void>();

/** Whether a dialog is open on top of everything else, with the page behind it out of reach. */
function isModal(dialogEl: HTMLDialogElement): boolean {
  try {
    return dialogEl.open && dialogEl.matches(":modal");
  } catch {
    // Browsers from before :modal don't just say no to it, they throw
    return false;
  }
}

/**
 * The modal dialog that's on top, if any are open. With several, it's the one
 * that's hit at its own middle, as the others are behind it.
 */
function topDialog(): HTMLDialogElement | undefined {
  const open = [...document.querySelectorAll("dialog")].filter(isModal);
  if (open.length < 2) return open[0];
  const reachable = open.filter((dialogEl) => {
    const { left, top, width, height } = dialogEl.getBoundingClientRect();
    return dialogEl.contains(document.elementFromPoint(left + width / 2, top + height / 2));
  });
  // A dialog can be inside another one, and then the inner one comes last
  return reachable.pop() ?? open.pop();
}

/** Moves a dialog's toasts somewhere they can be seen, once it's closed or taken off the page. */
function moveOutAfter(dialogEl: HTMLDialogElement, region: HTMLElement): void {
  const observer = new MutationObserver(() => {
    if (region.isConnected && isModal(dialogEl)) return;
    observer.disconnect();
    region.remove();
    const toasts = [...region.childNodes];
    if (toasts.length === 0) return;
    getOrCreateRegion().append(...toasts);
    // It may have moved away from the pointer, and it has lost focus
    toasts.forEach((toastEl) => restarts.get(toastEl)?.());
  });
  observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
}

function getOrCreateRegion(): HTMLElement {
  const dialog = topDialog();
  const regions = [...document.querySelectorAll<HTMLElement>(".klods-toast-region")];
  const existing = regions.find((r) => (dialog ? r.parentElement === dialog : !r.closest("dialog")));
  if (existing) return existing;
  const region = document.createElement("div");
  region.className = "klods-toast-region";
  region.setAttribute("aria-live", "polite");
  region.setAttribute("aria-atomic", "false");
  region.setAttribute("role", "region");
  region.setAttribute("aria-label", "Notifications");
  (dialog ?? document.body).appendChild(region);
  if (dialog) moveOutAfter(dialog, region);
  return region;
}

/** Long enough to read the message, and never less than 5 seconds. */
function readingTime(text: string): number {
  return Math.max(5000, 4000 + text.length * 50);
}

/** Dismisses a toast after a while. The wait starts again once it's no longer pointed at, or loses focus. */
function dismissLater(toastEl: HTMLElement, duration: number): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pointedAt = false;
  let focused = false;

  const wait = () => {
    clearTimeout(timer);
    if (!pointedAt && !focused) timer = setTimeout(() => dismissToast(toastEl), duration);
  };
  // Not mouseenter: after a tap, mouseleave only comes once something else is
  // tapped. A finger leaves when it's lifted.
  toastEl.addEventListener("pointerenter", () => {
    pointedAt = true;
    wait();
  });
  toastEl.addEventListener("pointerleave", () => {
    pointedAt = false;
    wait();
  });
  toastEl.addEventListener("focusin", () => {
    focused = true;
    wait();
  });
  toastEl.addEventListener("focusout", () => {
    focused = false;
    wait();
  });
  restarts.set(toastEl, () => {
    pointedAt = focused = false;
    wait();
  });
  wait();
}

function dismissToast(toastEl: HTMLElement): void {
  toastEl.setAttribute("data-dismissing", "");

  // Read the actual animation duration from the --klods-transition token so the
  // fallback respects user overrides. Parse "150ms" / "0.15s" → milliseconds.
  const raw = getComputedStyle(toastEl).getPropertyValue("--klods-transition").trim();
  const ms = raw.endsWith("ms") ? parseFloat(raw) : parseFloat(raw) * 1000;
  const fallbackMs = (Number.isFinite(ms) ? ms : 150) + 50; // small buffer past end

  // Cancel the fallback as soon as the animation fires naturally.
  const fallback = setTimeout(() => toastEl.remove(), fallbackMs);
  toastEl.addEventListener(
    "animationend",
    () => {
      clearTimeout(fallback);
      toastEl.remove();
    },
    { once: true }
  );
}

/**
 * Display a transient notification toast. Creates a `.klods-toast-region`
 * at the bottom-right of the viewport on first call. While a modal dialog is
 * open, the toast is shown on top of it.
 *
 * @example
 * showToast("File saved.")
 * showToast({ variant: "success" }, "Changes saved.")
 * showToast({ variant: "info" }, ["You have a ", a({ href: "/inbox" }, "new message.")])
 */
export function showToast(message: KlodsChild | KlodsChild[]): void;
export function showToast(options: ToastOptions, message: KlodsChild | KlodsChild[]): void;
export function showToast(a: ToastOptions | KlodsChild | KlodsChild[], b?: KlodsChild | KlodsChild[]): void {
  const [options, message] = normalizeArgs<ToastOptions>(a, b);
  const { variant = "default" } = options;

  const region = getOrCreateRegion();

  const toastEl = document.createElement("div");
  toastEl.className = variant === "default" ? "klods-toast" : `klods-toast klods-toast--${variant}`;
  toastEl.setAttribute("role", "status");

  const body = document.createElement("span");
  body.className = "klods-toast__body";
  if (typeof message === "string" || typeof message === "number") {
    body.textContent = String(message);
  } else {
    el("span", {}, message).render(body);
  }
  toastEl.appendChild(body);

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "klods-toast__close";
  closeBtn.setAttribute("aria-label", "Dismiss");
  closeBtn.addEventListener("click", () => dismissToast(toastEl));
  toastEl.appendChild(closeBtn);

  region.appendChild(toastEl);

  const duration = options.duration ?? readingTime(body.textContent ?? "");
  if (duration > 0) dismissLater(toastEl, duration);
}

/**
 * Remove all currently visible toasts immediately (no animation).
 * Useful for cleanup in docs previews or test environments.
 */
export function clearToasts(): void {
  document.querySelectorAll<HTMLElement>(".klods-toast-region").forEach((r) => {
    // Emptied too, or a dialog's toasts would be moved out to the page
    r.replaceChildren();
    r.remove();
  });
}

export type ToastTriggerProps = {
  /** The message to display inside the toast. Falls back to the button's children when omitted. */
  message?: KlodsChild | KlodsChild[];
  /** Visual style of the toast. Defaults to "default". */
  toastVariant?: ToastOptions["variant"];
  /** Auto-dismiss delay in ms. Pass 0 to keep indefinitely. Defaults to 5000, or longer for a long message. */
  duration?: number;
};

/**
 * A button that calls `showToast()` when clicked. Wires the event handler
 * automatically so no `onClick` prop is needed in the call site.
 */
export function toastTrigger(children: KlodsChild | KlodsChild[]): KlodsNode;
export function toastTrigger(
  props: (ToastTriggerProps & ButtonProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function toastTrigger(
  a?: (ToastTriggerProps & ButtonProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [{ message, toastVariant = "default", duration, ...buttonProps }, children] = normalizeArgs<
    ToastTriggerProps & ButtonProps & KlodsAttrs
  >(a, b);
  const msg = message ?? children;
  return button(
    {
      ...buttonProps,
      onClick: () =>
        showToast(
          { variant: toastVariant, ...(duration === undefined ? {} : { duration }) },
          msg as KlodsChild | KlodsChild[]
        ),
    },
    children
  );
}

/**
 * A button that calls `clearToasts()` when clicked.
 */
export function clearToastsTrigger(): KlodsNode;
export function clearToastsTrigger(children: KlodsChild | KlodsChild[]): KlodsNode;
export function clearToastsTrigger(
  props: (ButtonProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function clearToastsTrigger(
  a?: (ButtonProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<ButtonProps & KlodsAttrs>(a, b);
  return button({ ...props, onClick: () => clearToasts() }, children);
}
