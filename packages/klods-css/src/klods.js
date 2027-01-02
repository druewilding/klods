/**
 * klods.js — interactive helpers for vanilla HTML pages.
 *
 * A tiny companion to klods-css that wires up sidebar and nav toggling,
 * and copy buttons, without requiring a build step or klods-js.
 *
 * Usage:
 *   <script src="https://unpkg.com/klods-css@2/dist/klods.js"></script>
 *
 * The helpers are exposed on `window.klods`:
 *   klods.toggleSidebar(buttonEl)
 *   klods.toggleNav(buttonEl)
 *   klods.copyText(buttonEl)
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

  // How long a button says "Copied" for, in milliseconds
  var SAYS_SO_FOR = 2000;
  var copyTimers = new WeakMap();

  // The way from before navigator.clipboard, which is only there on HTTPS and
  // localhost. It copies what's selected.
  function copySelected() {
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    }
  }

  function copyTheOlderWay(text, sourceEl, isField, buttonEl) {
    var copied;
    if (sourceEl) {
      if (isField) {
        sourceEl.focus();
        sourceEl.select();
      } else {
        getSelection().selectAllChildren(sourceEl);
      }
      copied = copySelected();
      // Left selected if this didn't work either, ready to copy by hand
      if (copied) {
        getSelection().removeAllRanges();
        buttonEl.focus();
      }
      return copied;
    }
    var fieldEl = document.createElement("textarea");
    fieldEl.value = text;
    fieldEl.readOnly = true;
    fieldEl.className = "klods-sr-only";
    // Beside the button, as nothing outside an open dialog can have the focus
    buttonEl.after(fieldEl);
    fieldEl.select();
    copied = copySelected();
    fieldEl.remove();
    buttonEl.focus();
    return copied;
  }

  // Changes inside a button aren't always read out by screen readers, so it's
  // said from the end of the page, or of an open dialog
  function announce(buttonEl, words) {
    var placeEl = buttonEl.closest("dialog") || document.body;
    var statusEl = placeEl.querySelector(":scope > [data-copy-status]");
    if (!statusEl) {
      statusEl = document.createElement("div");
      statusEl.className = "klods-sr-only";
      statusEl.setAttribute("role", "status");
      statusEl.setAttribute("data-copy-status", "");
      placeEl.append(statusEl);
    }
    statusEl.textContent = "";
    // It's only read out if it changes after it's on the page
    setTimeout(function () {
      statusEl.textContent = words;
    }, 100);
  }

  /**
   * Copy some text, and say so on the button for a moment.
   * Pass a .klods-copy-button, with the text in its data-copy-text, or the id
   * of something on the page in its data-copy-from. If copying isn't allowed,
   * what's on the page is selected instead.
   * Gives a promise of whether it worked. copyText in klods-js does the same,
   * so change them together.
   */
  function copyText(buttonEl) {
    var from = buttonEl.getAttribute("data-copy-from");
    var sourceEl = from === null ? null : document.getElementById(from);
    var isField = !!sourceEl && /^(INPUT|TEXTAREA)$/.test(sourceEl.tagName);
    var text = sourceEl ? (isField ? sourceEl.value : sourceEl.textContent) : buttonEl.getAttribute("data-copy-text");
    if (text === null) return Promise.resolve(false);

    return new Promise(function (resolve) {
      resolve(navigator.clipboard.writeText(text));
    })
      .then(
        function () {
          return true;
        },
        function () {
          return copyTheOlderWay(text, sourceEl, isField, buttonEl);
        }
      )
      .then(function (copied) {
        var state = copied ? "copied" : "failed";
        var wordsEl = buttonEl.querySelector(".klods-copy-button__" + state);
        buttonEl.setAttribute("data-copy-state", state);
        announce(buttonEl, wordsEl ? wordsEl.textContent : "");
        clearTimeout(copyTimers.get(buttonEl));
        copyTimers.set(
          buttonEl,
          setTimeout(function () {
            buttonEl.removeAttribute("data-copy-state");
          }, SAYS_SO_FOR)
        );
        return copied;
      });
  }

  global.klods = { toggleSidebar: toggleSidebar, toggleNav: toggleNav, copyText: copyText };
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this);
