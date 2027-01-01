/**
 * klods.js — interactive helpers for vanilla HTML pages.
 *
 * A tiny companion to klods-css that wires up sidebar and nav toggling
 * without requiring a build step or klods-js.
 *
 * Usage:
 *   <script src="https://unpkg.com/klods-css/dist/klods.js"></script>
 *
 * The helpers are exposed on `window.klods`:
 *   klods.toggleSidebar(buttonEl)
 *   klods.toggleNav(buttonEl)
 */
(function (global) {
  "use strict";

  // What opened each page's sidebar
  var sidebarOpeners = new WeakMap();

  function setSidebarOpen(pageEl, open, leaveFocus) {
    var sidebarEl = pageEl.querySelector(":scope > .klods-sidebar");
    var opener = sidebarOpeners.get(pageEl);
    var focused = document.activeElement;
    // A click beside the sidebar has already taken the focus off it
    var focusInside = focused === document.body || (sidebarEl && sidebarEl.contains(focused));
    pageEl.toggleAttribute("data-sidebar-open", open);
    if (opener && opener.hasAttribute("aria-expanded")) opener.setAttribute("aria-expanded", String(open));
    if (leaveFocus) return;

    // The bottom navigation comes after the sidebar, so Tab wouldn't get there
    // from it. It's the sidebar that gets the focus, not its first field, which
    // would bring up the phone's keyboard.
    if (open && sidebarEl && opener && opener.closest(".klods-bottom-nav")) {
      if (!sidebarEl.hasAttribute("tabindex")) sidebarEl.tabIndex = -1;
      sidebarEl.focus({ preventScroll: true });
    } else if (!open && focusInside && opener) {
      opener.focus({ preventScroll: true });
    }
  }

  // On the document, as the focus may not be in the page, and the key with it
  var escapeWired = false;
  function closeSidebarsWithEscape() {
    if (escapeWired) return;
    escapeWired = true;
    document.addEventListener("keydown", function (e) {
      // An open dialog closes first
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      document.querySelectorAll(".klods-page[data-sidebar-open]").forEach(function (pageEl) {
        setSidebarOpen(pageEl, false);
      });
    });
  }

  /**
   * Toggle the open/closed state of the sidebar drawer.
   * Pass the button that was clicked, which has to be inside .klods-page. If it
   * has an aria-expanded, that's kept up to date.
   *
   * On first call per page element, auto-wires:
   *  - Clicking a link inside the sidebar closes the drawer.
   *  - Clicking the backdrop (outside sidebar and header) closes the drawer.
   *  - Escape closes the drawer, and goes back to the button.
   */
  function toggleSidebar(targetEl) {
    var pageEl = targetEl.closest(".klods-page");
    if (!pageEl) return;

    if (!pageEl.hasAttribute("data-sidebar-wired")) {
      pageEl.setAttribute("data-sidebar-wired", "");
      var sidebarEl = pageEl.querySelector(":scope > .klods-sidebar");
      if (sidebarEl) {
        sidebarEl.addEventListener("click", function (e) {
          e.stopPropagation();
        });
        // The link decides where the focus goes
        sidebarEl.addEventListener("click", function (e) {
          if (e.target.closest("a")) setSidebarOpen(pageEl, false, true);
        });
      }
      pageEl.addEventListener("click", function (e) {
        if (!pageEl.hasAttribute("data-sidebar-open")) return;
        var headerEl = pageEl.querySelector(":scope > .klods-header");
        if (headerEl && headerEl.contains(e.target)) return;
        // The click that opened it gets here too
        var opener = sidebarOpeners.get(pageEl);
        if (opener && opener !== pageEl && opener.contains(e.target)) return;
        setSidebarOpen(pageEl, false);
      });
      closeSidebarsWithEscape();
    }

    var open = !pageEl.hasAttribute("data-sidebar-open");
    // The bottom navigation is only for phones, but can be shown elsewhere. On a
    // wide screen the sidebar is part of the page, so there's nothing to open.
    if (open && targetEl.closest(".klods-bottom-nav")) {
      var drawerEl = pageEl.querySelector(":scope > .klods-sidebar");
      if (!drawerEl || getComputedStyle(drawerEl).position === "static") return;
    }
    if (open) sidebarOpeners.set(pageEl, targetEl);
    setSidebarOpen(pageEl, open);
  }

  /**
   * Toggle the open/closed state of a .klods-nav--collapse element.
   * Pass the toggle button element (or any element inside the nav).
   */
  function toggleNav(targetEl) {
    var navEl = targetEl.closest(".klods-nav--collapse");
    if (!navEl) return;
    if (navEl.hasAttribute("data-nav-open")) {
      navEl.removeAttribute("data-nav-open");
    } else {
      navEl.setAttribute("data-nav-open", "");
    }
  }

  global.klods = { toggleSidebar: toggleSidebar, toggleNav: toggleNav };
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this);
