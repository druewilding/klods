// Layout builders — the four corners and the "I-always-forget" utilities.
// Each builder is a thin wrapper around `builder()` from core.ts.

import type { KlodsAttrs, KlodsChild } from "./core.js";
import { builder, el, KlodsNode } from "./core.js";

// ── Page ─────────────────────────────────────────────────────────────────
export type PageProps = {
  /** Render with a sidebar column. */
  sidebar?: boolean;
  /** Which side the sidebar appears on. Defaults to `"leading"` (inline-start). */
  sidebarPosition?: "leading" | "trailing";
  /** Keep the header pinned to the top of the viewport while the page scrolls. */
  stickyHeader?: boolean;
};

export const page = builder<PageProps>({
  tag: "div",
  base: "klods-page",
  modifiers: {
    sidebar: "klods-page--with-sidebar",
    sidebarPosition: (v) => (v === "trailing" ? "klods-page--sidebar-trailing" : undefined),
    stickyHeader: "klods-page--sticky-header",
  },
});

// ── Page slots ───────────────────────────────────────────────────────────
export const header = builder({ tag: "header", base: "klods-header" });
export const sidebar = builder({ tag: "aside", base: "klods-sidebar" });

export type ContentProps = {
  /** Cap content width to --klods-content-max and center it. */
  narrow?: boolean;
};
export const content = builder<ContentProps>({
  tag: "main",
  base: "klods-content",
  modifiers: { narrow: "klods-content--narrow" },
});

export const footer = builder({ tag: "footer", base: "klods-footer" });
export const section = builder({ tag: "section", base: "klods-section" });

// ── Layout utilities ─────────────────────────────────────────────────────
type GapProp = { gap?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 };

const gapModifier = (prefix: string) => (v: number | undefined) =>
  v === undefined ? undefined : `${prefix}--gap-${v}`;

type StackProps = GapProp & { narrow?: boolean };

export const stack = builder<StackProps>({
  tag: "div",
  base: "klods-stack",
  modifiers: { gap: gapModifier("klods-stack"), narrow: "klods-stack--narrow" },
});

export const cluster = builder<GapProp>({
  tag: "div",
  base: "klods-cluster",
  modifiers: { gap: gapModifier("klods-cluster") },
});

type RowProps = GapProp & { inline?: boolean };
export const row = builder<RowProps>({
  tag: "div",
  base: "klods-row",
  modifiers: { gap: gapModifier("klods-row"), inline: "klods-row--inline" },
});

export type GridProps = GapProp & {
  cols?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Auto-fit responsive columns; pair with `--klods-grid-min` if you want a custom minimum. */
  fit?: boolean;
};
export const grid = builder<GridProps>({
  tag: "div",
  base: "klods-grid",
  modifiers: {
    gap: gapModifier("klods-grid"),
    cols: (v) => (v === undefined ? undefined : `klods-grid--cols-${v}`),
    fit: "klods-grid--fit",
  },
});

export const center = builder({ tag: "div", base: "klods-center" });
export const spread = builder({ tag: "div", base: "klods-spread" });

// ── Convenience: empty fragment-ish wrapper for quick text + nodes ──────
export function text(value: string | number): KlodsNode {
  // Wrap loose text in a span so it composes anywhere a KlodsNode is expected.
  return new KlodsNode("span", {}, [String(value)]);
}

// Re-export attribute / child types so consumers can extend a builder neatly.
export type { KlodsAttrs, KlodsChild };

// ── Sidebar toggle ───────────────────────────────────────────────────────

/**
 * Hamburger button for toggling the sidebar on mobile. Only rendered by CSS
 * on narrow viewports. Wire up with `toggleSidebar`.
 *
 * @example
 * sidebarToggle({ onClick: (e) => toggleSidebar(e.currentTarget as HTMLElement) })
 */
export function sidebarToggle(attrs?: KlodsAttrs | null): KlodsNode {
  return el("button", {
    type: "button",
    "aria-label": "Toggle sidebar",
    class: "klods-sidebar-toggle",
    ...(attrs ?? {}),
  });
}

// What opened each page's sidebar
const sidebarOpeners = new WeakMap<Element, HTMLElement>();

function setSidebarOpen(pageEl: HTMLElement, open: boolean, { moveFocus = true } = {}): void {
  const sidebarEl = pageEl.querySelector<HTMLElement>(":scope > .klods-sidebar");
  const opener = sidebarOpeners.get(pageEl);
  const focused = document.activeElement;
  // A click beside the sidebar has already taken the focus off it
  const focusInside = focused === document.body || sidebarEl?.contains(focused);
  pageEl.toggleAttribute("data-sidebar-open", open);
  if (opener?.hasAttribute("aria-expanded")) opener.setAttribute("aria-expanded", String(open));
  if (!moveFocus) return;

  // The bottom navigation comes after the sidebar, so Tab wouldn't get there
  // from it. It's the sidebar that gets the focus, not its first field, which
  // would bring up the phone's keyboard.
  if (open && sidebarEl && opener?.closest(".klods-bottom-nav")) {
    if (!sidebarEl.hasAttribute("tabindex")) sidebarEl.tabIndex = -1;
    sidebarEl.focus({ preventScroll: true });
  } else if (!open && focusInside) {
    opener?.focus({ preventScroll: true });
  }
}

// On the document, as the focus may not be in the page, and the key with it
let escapeWired = false;
function closeSidebarsWithEscape(): void {
  if (escapeWired) return;
  escapeWired = true;
  document.addEventListener("keydown", (e) => {
    // An open dialog closes first
    if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
    for (const pageEl of document.querySelectorAll<HTMLElement>(".klods-page[data-sidebar-open]")) {
      setSidebarOpen(pageEl, false);
    }
  });
}

/**
 * Toggle the open/closed state of the sidebar. Pass the button that was
 * clicked, which has to be inside the `.klods-page`. If it has an
 * `aria-expanded`, that's kept up to date.
 *
 * On first call per page element, auto-wires permanent listeners:
 *  - Clicking a link inside the sidebar closes the drawer.
 *  - Clicking the backdrop (outside the sidebar and header) closes the drawer.
 *  - Escape closes the drawer, and goes back to the button.
 *
 * @example
 * sidebarToggle({ onClick: (e) => toggleSidebar(e.currentTarget as HTMLElement) })
 */
export function toggleSidebar(targetEl: HTMLElement): void {
  const pageEl = targetEl.closest(".klods-page") as HTMLElement | null;
  if (!pageEl) return;

  // Set up permanent listeners once per page element.
  if (!pageEl.hasAttribute("data-sidebar-wired")) {
    pageEl.setAttribute("data-sidebar-wired", "");
    const sidebarEl = pageEl.querySelector<HTMLElement>(":scope > .klods-sidebar");
    if (sidebarEl) {
      // Prevent sidebar clicks reaching the backdrop listener below.
      sidebarEl.addEventListener("click", (e) => e.stopPropagation());
      // Close when a link inside the sidebar is clicked. The link decides
      // where the focus goes.
      sidebarEl.addEventListener("click", (e) => {
        if ((e.target as HTMLElement).closest("a")) setSidebarOpen(pageEl, false, { moveFocus: false });
      });
    }
    // Close when the backdrop is clicked (outside sidebar and header).
    pageEl.addEventListener("click", (e) => {
      if (!pageEl.hasAttribute("data-sidebar-open")) return;
      const headerEl = pageEl.querySelector<HTMLElement>(":scope > .klods-header");
      if (headerEl?.contains(e.target as Node)) return;
      // The click that opened it gets here too
      const opener = sidebarOpeners.get(pageEl);
      if (opener !== pageEl && opener?.contains(e.target as Node)) return;
      setSidebarOpen(pageEl, false);
    });
    closeSidebarsWithEscape();
  }

  const open = !pageEl.hasAttribute("data-sidebar-open");
  // The bottom navigation is only for phones, but can be shown elsewhere. On a
  // wide screen the sidebar is part of the page, so there's nothing to open.
  if (open && targetEl.closest(".klods-bottom-nav")) {
    const sidebarEl = pageEl.querySelector(":scope > .klods-sidebar");
    if (!sidebarEl || getComputedStyle(sidebarEl).position === "static") return;
  }
  if (open) sidebarOpeners.set(pageEl, targetEl);
  setSidebarOpen(pageEl, open);
}
