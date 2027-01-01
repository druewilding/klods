import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

// Moves an element down onto a whole pixel, then scrolls it to the top of
// the window, so its screenshot doesn't depend on the height of what's above
// it (see the examples below), and nor does a screenshot of the whole window
async function ontoWholePixel(element: Locator, { scroll = false } = {}) {
  await element.evaluate((el: HTMLElement, scrollToIt: boolean) => {
    el.style.marginTop = "";
    // Its position on the page, not in the window: at the bottom of the page
    // the scroll position itself can be part way through a pixel
    const top = el.getBoundingClientRect().top + window.scrollY;
    el.style.marginTop = `${Math.ceil(top) - top}px`;
    if (scrollToIt) el.scrollIntoView();
  }, scroll);
}

const THEMES = [
  { name: "default", param: "" },
  { name: "dark", param: "dark" },
  { name: "playful", param: "playful" },
  { name: "brutalist", param: "brutalist" },
] as const;

for (const { name: theme, param } of THEMES) {
  test(`${theme} theme`, async ({ page }) => {
    // Three times the usual 30 seconds: each theme screenshots every example,
    // and on main all four themes run at once
    test.slow();
    const url = param ? `/klods/docs/?theme=${param}` : "/klods/docs/";
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const examples = page.locator(".docs-example");
    const count = await examples.count();

    for (let i = 0; i < count; i++) {
      const example = examples.nth(i);
      const id = (await example.getAttribute("id")) ?? `example-${i}`;
      const preview = example.locator(".docs-example__preview");

      await preview.scrollIntoViewIfNeeded();
      // Each example sits wherever the examples above it end, often part way
      // through a pixel. Text and borders are drawn differently at different
      // fractions, so adding one example would change the screenshots of every
      // example below it. A margin of under a pixel moves each one down onto a
      // whole pixel, so its screenshot doesn't depend on what's above it.
      await ontoWholePixel(preview);
      // Soft, so one run reports every changed example, not just the first
      await expect.soft(preview).toHaveScreenshot([theme, `${id}.png`]);
    }
  });
}

// Windows' contrast themes and Firefox's own colors drop every background, so
// anything drawn with one needs styles of its own to show at all
const FORCED_COLORS_EXAMPLES = [
  "high-contrast",
  "bars-with-a-mark",
  "bottom-navigation",
  "breadcrumb",
  "button-group-with-active-state",
  "chat-a-few-friends",
  "chat-still-typing",
  "chat-with-other-pieces-in-it",
  "details",
  "column-chart-links",
  "column-chart-side-by-side",
  "donut",
  "details-like-a-small-button",
  "form-select-and-option",
  "form-switch",
  "form-switch-that-saves-itself",
  "line-chart-below-zero",
  "line-chart-compared-with-what-s-usual",
  "nav",
  "pagination",
  "segmented-control-disabled-option",
  "segmented-control-made-of-links",
  "sparkline",
  "status",
  "tabs",
  "toc-active-link",
  "toc-active-sub-item",
];

test("default theme in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  for (const id of FORCED_COLORS_EXAMPLES) {
    const preview = page.locator(`#${id} .docs-example__preview`);
    await preview.scrollIntoViewIfNeeded();
    await ontoWholePixel(preview);
    await expect.soft(preview).toHaveScreenshot(["forced-colors", `${id}.png`]);
  }

  // The item you're on in a menu
  const menu = page.locator("#menu .docs-example__preview");
  await ontoWholePixel(menu);
  await menu.getByRole("menuitem", { name: "Copy" }).focus();
  await expect.soft(menu).toHaveScreenshot(["forced-colors", "menu-focused.png"]);

  // The × that closes a modal
  await page.locator("#modal").getByRole("button", { name: "Open modal" }).click();
  await expect(page.locator("dialog[open]")).toHaveScreenshot(["forced-colors", "modal-open.png"]);
});

// The examples above only show what's on the page, not an open modal
test("a long modal scrolls its body, keeping its header and actions in view", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.goto("/klods/docs/#modal-long-content", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await ontoWholePixel(page.locator("#modal-long-content"), { scroll: true });
  await page.locator("#modal-long-content").getByRole("button", { name: "Read the terms" }).click();

  const dialog = page.locator("dialog[open]");
  const body = dialog.locator(".klods-modal__body");
  expect(await body.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect(dialog.getByRole("heading", { name: "Terms of play" })).toBeInViewport();
  await expect(dialog.getByRole("button", { name: "Agree" })).toBeInViewport();

  await expect(page).toHaveScreenshot(["default", "modal-long-content-open.png"]);
});

test("a modal's paragraphs, fields and tick boxes are evenly spaced", async ({ page }) => {
  await page.goto("/klods/docs/#modal-form", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#modal-form").getByRole("button", { name: "Save build" }).click();
  await expect(page.locator("dialog[open]")).toHaveScreenshot(["default", "modal-form-open.png"]);

  // A sentence straight in the body stays a sentence
  const body = page.locator("dialog[open] .klods-modal__body");
  await body.evaluate((el) => (el.innerHTML = "Delete <strong>Castle</strong>?"));
  await expect(body).toHaveCSS("display", "block");
});

test("a modal focuses the button or field with autofocus, each time it opens", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  // Only once it's open: loading the page doesn't jump to it
  await expect(page.locator("body")).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const example = page.locator("#modal-initial-focus");
  for (let time = 0; time < 2; time++) {
    await example.getByRole("button", { name: "Delete build" }).click();
    await expect(example.getByRole("button", { name: "Keep it" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(example.locator("dialog[open]")).toHaveCount(0);

    await example.getByRole("button", { name: "Name build" }).click();
    await expect(example.getByRole("textbox", { name: "Build name" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(example.locator("dialog[open]")).toHaveCount(0);
  }
});

test("a toast from a dialog can be used while it's open, and stays when it closes", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const example = page.locator("#toast-from-a-dialog");
  const dialog = example.locator("dialog[open]");
  const toasts = page.locator(".klods-toast");

  await example.getByRole("button", { name: "Open dialog" }).click();
  await dialog.getByRole("button", { name: "Save" }).click();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(toasts).toHaveCount(2);

  // Behind the dialog, this click would never reach the toast
  await toasts.first().getByRole("button", { name: "Dismiss" }).click();
  await expect(toasts).toHaveCount(1);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(toasts).toHaveCount(1);
  await expect(toasts).toBeVisible();
});

// Puts two dialogs on the page, each with a button that shows a toast. The
// second one in the page opens first, so the first one is on top.
async function openTwoDialogs(page: Page) {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("#toast .docs-example__preview button");
    const [upper, lower] = ["upper", "lower"].map((id, i) => {
      const dialog = document.createElement("dialog");
      dialog.id = id;
      dialog.append(buttons[i]!);
      document.body.append(dialog);
      return dialog;
    });
    lower!.showModal();
    upper!.showModal();
    // As in Safari, where clicking a button doesn't focus it
    (document.activeElement as HTMLElement).blur();
    upper!.querySelector("button")!.click();
  });
}

test("a toast goes in the dialog that's on top, and on to the next one when it closes", async ({ page }) => {
  await openTwoDialogs(page);
  await expect(page.locator("#upper .klods-toast")).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLDialogElement>("#upper")!.close());
  await expect(page.locator("#lower .klods-toast")).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLDialogElement>("#lower")!.close());
  await expect(page.locator("body > .klods-toast-region .klods-toast")).toBeVisible();
});

test("a toast outlives a dialog that's taken off the page", async ({ page }) => {
  await openTwoDialogs(page);
  await page.evaluate(() => document.querySelectorAll("#upper, #lower").forEach((dialog) => dialog.remove()));
  await expect(page.locator("body > .klods-toast-region .klods-toast")).toBeVisible();
});

test("a toast that was pointed at still goes by itself after its dialog closes", async ({ page }) => {
  await page.clock.install();
  await openTwoDialogs(page);
  await page.locator("#upper .klods-toast").hover();
  await page.clock.runFor(20_000);
  await expect(page.locator(".klods-toast")).toHaveCount(1);
  await page.evaluate(() => document.querySelectorAll("dialog").forEach((dialog) => dialog.close()));
  await expect(page.locator("body > .klods-toast-region .klods-toast")).toBeVisible();
  await page.mouse.move(0, 0);
  await page.clock.runFor(20_000);
  await expect(page.locator(".klods-toast")).toHaveCount(0);
});

test("a tap doesn't stop a toast from going by itself", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true });
  const page = await context.newPage();
  await page.clock.install();
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  await page.locator("#toast").getByRole("button", { name: "Success" }).tap();
  await page.locator(".klods-toast__body").tap();
  await page.clock.runFor(20_000);
  await expect(page.locator(".klods-toast")).toHaveCount(0);
  await context.close();
});

test("a right-click menu opens at the click, with its submenu beside it", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.goto("/klods/docs/#menu-right-click", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await ontoWholePixel(page.locator("#menu-right-click"), { scroll: true });
  const area = page.locator("#menu-right-click .docs-example__preview .klods-box");
  await area.click({ button: "right", position: { x: 40, y: 10 } });

  const menus = page.locator(".klods-menu--floating");
  await expect(menus).toHaveCount(1);
  await expect(menus.getByRole("menuitem", { name: "Copy" })).toBeFocused();
  await menus.getByRole("menuitem", { name: "Share" }).hover();
  await expect(menus).toHaveCount(2);
  await expect(menus.nth(1).getByRole("menuitem", { name: "Email" })).toBeInViewport();

  await expect(page).toHaveScreenshot(["default", "menu-right-click-open.png"]);

  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(menus).toHaveCount(0);
});

test("a toolbar button's ▾ opens its menu underneath", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.goto("/klods/docs/#toolbar-with-a-menu", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await ontoWholePixel(page.locator("#toolbar-with-a-menu"), { scroll: true });
  await page
    .locator("#toolbar-with-a-menu .docs-example__preview")
    .getByRole("button", { name: "Pull options" })
    .click();

  const menus = page.locator(".klods-menu--floating");
  await expect(menus).toHaveCount(1);
  await expect(menus.getByRole("menuitem", { name: "Pull", exact: true })).toBeFocused();

  await expect(page).toHaveScreenshot(["default", "toolbar-menu-open.png"]);

  await page.keyboard.press("Escape");
  await expect(menus).toHaveCount(0);
});

test("a menu from a toolbar on the right stays inside the window", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 480 });
  await page.goto("/klods/docs/#toolbar-on-the-right", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await ontoWholePixel(page.locator("#toolbar-on-the-right"), { scroll: true });
  await page
    .locator("#toolbar-on-the-right .docs-example__preview")
    .getByRole("button", { name: "Push options" })
    .click();

  const menus = page.locator(".klods-menu--floating");
  await expect(menus).toHaveCount(1);
  await expect(menus.getByRole("menuitem", { name: "Push", exact: true })).toBeFocused();

  await expect(page).toHaveScreenshot(["default", "toolbar-on-the-right-menu-open.png"]);

  await page.keyboard.press("Escape");
  await expect(menus).toHaveCount(0);
});

test("an input stack shows the focus around the whole frame", async ({ page }) => {
  await page.goto("/klods/docs/#input-stack", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const preview = page.locator("#input-stack .docs-example__preview");
  await ontoWholePixel(preview);
  await preview.getByRole("textbox", { name: "Description" }).focus();
  await expect(preview).toHaveScreenshot(["default", "input-stack-focused.png"]);
});

// The landing page's demo, finished, in each theme. With reduced motion it
// starts finished and still, in the page's own theme.
for (const { name: theme, param } of THEMES) {
  test(`the landing page's demo in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(param ? `/klods/?theme=${param}` : "/klods/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    const frame = page.locator(".landing-demo__frame > div");
    await ontoWholePixel(frame);
    await expect(frame).toHaveScreenshot([theme, "landing-demo.png"]);
  });
}

test("old links to the docs' sections go on to the docs", async ({ page }) => {
  await page.goto("/klods/#themes-builder");
  await expect(page).toHaveURL(/\/klods\/docs\/#themes-builder$/);
});

// Puts some HTML at the top of the docs page, where klods' CSS applies
async function showHtml(page: Page, html: string) {
  await page.goto("/klods/docs/?theme=light", { waitUntil: "networkidle" });
  await page.evaluate((markup) => {
    const box = document.createElement("div");
    box.id = "trying-out";
    box.innerHTML = markup;
    document.body.prepend(box);
  }, html);
  return page.locator("#trying-out");
}

const colorOf = (element: Locator) => element.evaluate((el) => getComputedStyle(el).color);

test("an amount at the end of a list item keeps the color of what it's in", async ({ page }) => {
  const shown = await showHtml(
    page,
    `<ul class="klods-list"><li class="klods-list__item"><span class="klods-list__trail">
      <span id="plain" class="klods-numeric">1</span>
      <span class="klods-badge klods-badge--accent"><span id="in-badge" class="klods-numeric">2</span></span>
      <span class="klods-text-danger"><span id="in-color" class="klods-numeric">3</span></span>
    </span></li></ul>`
  );
  expect(await colorOf(shown.locator("#plain"))).toBe("rgb(26, 26, 26)");
  expect(await colorOf(shown.locator("#in-badge"))).toBe(await colorOf(shown.locator(".klods-badge")));
  expect(await colorOf(shown.locator("#in-color"))).toBe(await colorOf(shown.locator(".klods-text-danger")));
});

test("status text follows colors set on a container", async ({ page }) => {
  const shown = await showHtml(
    page,
    `<div style="--klods-color-danger: #00f; --klods-color-fg: #00f">
      <div class="klods-field klods-field--invalid"><p class="klods-error">Too short</p></div>
      <span class="klods-text-danger">Late</span>
    </div>`
  );
  // color-mix() gives color(srgb 0 0 1)
  const blue = /^(rgb\(0, 0, 255\)|color\(srgb 0 0 1\))$/;
  expect(await colorOf(shown.locator(".klods-error"))).toMatch(blue);
  expect(await colorOf(shown.locator(".klods-text-danger"))).toMatch(blue);
});

test("list items wrap long words, but don't squeeze a badge", async ({ page }) => {
  const shown = await showHtml(
    page,
    `<ul class="klods-list" style="width: 200px">
      <li class="klods-list__item"><span class="klods-list__content">AVERYLONGNAMEWITHNOWHERETOBREAKATALL</span>
        <span class="klods-list__trail">42.50</span></li>
      <li class="klods-list__item"><span class="klods-list__content"><span class="klods-row">
        <span>A fairly long title that wraps onto lines</span><span id="squeezed" class="klods-badge">Archived</span>
      </span></span></li>
    </ul>
    <span id="whole" class="klods-badge">Archived</span>`
  );
  const sizeOf = async (selector: string) => (await shown.locator(selector).boundingBox())!;
  const list = shown.locator(".klods-list");
  expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  expect((await sizeOf("#squeezed")).width).toBeCloseTo((await sizeOf("#whole")).width, 0);
});

// A page of its own with bottom navigation, on a phone, made with the built
// klods-css and klods-js
async function openPhonePage(page: Page, { theme = "light", footer = true } = {}) {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/klods/docs/", { waitUntil: "domcontentloaded" });
  await page.setContent('<!doctype html><html lang="en"><head></head><body></body></html>');
  await page.evaluate((name) => (document.documentElement.dataset.theme = name), theme);
  await page.addStyleTag({ path: "../../packages/klods-css/dist/klods.css" });
  await page.addScriptTag({ path: "../../packages/klods-js/dist/klods.umd.js" });
  await page.evaluate((withFooter) => {
    const k = (window as unknown as { Klods: typeof import("klods-js") }).Klods;
    k.page({ sidebar: true }, [
      k.header(k.strong("My app")),
      k.sidebar(k.nav(k.navList(["Yarn", "Patterns", "Settings"].map((name) => k.navLink({ href: "#" }, name))))),
      k.content(
        k.stack([
          k.button({ onClick: () => k.showToast("Saved", { variant: "success" }) }, "Save"),
          ...Array.from({ length: 12 }, (_, i) => k.card(`Row ${i + 1}`)),
          k.button({ id: "last" }, "Last"),
        ])
      ),
      withFooter ? k.footer("The end") : null,
      k.bottomNav([
        k.bottomNavItem({ href: "#", icon: k.homeIcon(), active: true }, "Home"),
        k.bottomNavItem({ href: "#", icon: k.folderIcon() }, "Projects"),
        k.bottomNavItem({ href: "#", icon: k.searchIcon() }, "Search"),
        k.bottomNavItem({ href: "#", icon: k.userIcon() }, "Profile"),
        k.bottomNavMore(),
      ]),
    ]).render(document.body);
  }, footer);
  return page.getByRole("navigation", { name: "Main pages" });
}

for (const { name: theme, param } of THEMES) {
  test(`bottom navigation on a phone in the ${theme} theme`, async ({ page }) => {
    await openPhonePage(page, { theme: param || "light" });
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot([theme, "bottom-nav-phone.png"]);
  });
}

test("the page and its toasts keep clear of the bottom navigation", async ({ page }) => {
  const bar = await openPhonePage(page);
  const top = (await bar.boundingBox())!.y;
  expect(top).toBe(640 - 64);

  await page.getByRole("button", { name: "Save" }).click();
  const toast = (await page.locator(".klods-toast").boundingBox())!;
  expect(toast.y + toast.height).toBeLessThan(top);

  // Moving to something with the keyboard doesn't leave it behind the bar
  const last = page.locator("#last");
  await last.focus();
  const button = (await last.boundingBox())!;
  expect(button.y + button.height).toBeLessThanOrEqual(top);

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const footer = (await page.locator(".klods-footer").boundingBox())!;
  expect(footer.y + footer.height).toBeLessThanOrEqual(top);

  // And there's no room left for it once it's gone
  await page.setViewportSize({ width: 1000, height: 640 });
  await expect(bar).toBeHidden();
  await expect(page.locator(".klods-page")).toHaveCSS("padding-bottom", "0px");
  await expect(page.locator(".klods-toast-region")).toHaveCSS("bottom", "24px");
});

test("More opens the sidebar, which closes with a tap beside it or Escape", async ({ page }) => {
  const bar = await openPhonePage(page);
  const more = bar.getByRole("button", { name: "More pages" });
  const drawer = page.locator(".klods-sidebar");

  await more.click();
  await expect(drawer).toBeVisible();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await expect(page).toHaveScreenshot(["default", "bottom-nav-more-open.png"]);

  // The bar is behind the backdrop now, so a tap on it only closes the sidebar
  await page.mouse.click(345, 620);
  await expect(drawer).toBeHidden();
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect(more).toBeFocused();

  // With the keyboard, the next stop is the first link in the sidebar
  await page.keyboard.press("Enter");
  await expect(drawer).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("link", { name: "Yarn" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(more).toBeFocused();
});

for (const script of ["klods-js", "klods.js"]) {
  test(`a copy button copies, and says so, with ${script}`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/klods/docs/#copy-button-from-the-page", { waitUntil: "networkidle" });
    const copy = page.getByRole("button", { name: "Copy pattern" });
    if (script === "klods.js") {
      // Only the HTML, without klods-js's listeners
      await page.addScriptTag({ path: "../../packages/klods-css/dist/klods.js" });
      await copy.evaluate((el) => {
        el.setAttribute("onclick", "klods.copyText(this)");
        el.outerHTML = String(el.outerHTML);
      });
    }
    const width = (await copy.boundingBox())!.width;

    await copy.click();
    await expect(copy.getByText("Copied")).toBeVisible();
    expect((await copy.boundingBox())!.width).toBe(width);
    await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeAttached();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "cast on 24\nknit 2, purl 2\nrepeat until it's a scarf"
    );
    await expect(copy.getByText("Copied")).toBeHidden();

    // The older way, for a page without HTTPS
    await page.evaluate(() => navigator.clipboard.writeText(""));
    await page.evaluate(() => (navigator.clipboard.writeText = () => Promise.reject(new Error("Not allowed"))));
    await copy.press("Enter");
    await expect(copy.getByText("Copied")).toBeVisible();
    await expect(copy).toBeFocused();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("knit 2, purl 2");

    // When that isn't allowed either
    await page.evaluate(() => (document.execCommand = () => false));
    await copy.click();
    await expect(copy.getByText("Selected, now copy it")).toBeVisible();
    expect(await page.evaluate(() => String(getSelection()))).toContain("knit 2, purl 2");
  });
}

test("what copy buttons say once they've copied", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Set by hand, as it only lasts a moment
  const say = (state: string) =>
    page.locator(".klods-copy-button").evaluateAll((buttons, state) => {
      buttons.forEach((button) => button.setAttribute("data-copy-state", state));
    }, state);
  const shoot = async (id: string, folder: string, name: string) => {
    const preview = page.locator(`#${id} .docs-example__preview`);
    await preview.scrollIntoViewIfNeeded();
    await ontoWholePixel(preview);
    await expect.soft(preview).toHaveScreenshot([folder, name]);
  };

  await say("copied");
  await shoot("copy-button", "default", "copy-button-copied.png");
  await shoot("copy-button-only-an-icon", "default", "copy-button-only-an-icon-copied.png");
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await shoot("copy-button", "forced-colors", "copy-button-copied.png");
  await page.emulateMedia({ forcedColors: "none", reducedMotion: "reduce" });
  await say("failed");
  await shoot("copy-button-from-the-page", "default", "copy-button-from-the-page-failed.png");
});

// The same buttons in plain HTML, with the small script that comes with klods-css
test("More works with klods.js too", async ({ page }) => {
  await openPhonePage(page);
  // Only the HTML, without klods-js's listeners
  await page.evaluate(() => (document.body.innerHTML = String(document.body.innerHTML)));
  await page.addScriptTag({ path: "../../packages/klods-css/dist/klods.js" });
  const more = page.getByRole("button", { name: "More pages" });
  await more.evaluate((el) => el.setAttribute("onclick", "klods.toggleSidebar(this)"));
  const drawer = page.locator(".klods-sidebar");

  await more.click();
  await expect(drawer).toBeFocused();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(more).toBeFocused();
});

// Both scripts that can open the sidebar: klods-js, and the small one that comes
// with klods-css for pages without a build step
for (const script of ["klods-js", "klods.js"] as const) {
  test.describe(`the sidebar, opened with ${script}`, () => {
    // Adds a sidebar toggle to the header, and hands its click and More's to the script
    async function openPage(page: Page) {
      await openPhonePage(page);
      await page.addScriptTag({ path: "../../packages/klods-css/dist/klods.js" });
      await page.evaluate((name) => {
        document.body.innerHTML = String(document.body.innerHTML);
        const button = document.createElement("button");
        button.className = "klods-sidebar-toggle";
        button.setAttribute("aria-label", "Toggle sidebar");
        document.querySelector(".klods-header")!.prepend(button);
        document.querySelector(".klods-sidebar")!.insertAdjacentHTML("beforeend", "<p>Only words</p>");
        const { Klods, klods } = window as unknown as Record<string, { toggleSidebar: (el: Element) => void }>;
        const { toggleSidebar } = (name === "klods-js" ? Klods : klods)!;
        const more = document.querySelector('[aria-label="More pages"]')!;
        for (const el of [button, more]) el.addEventListener("click", () => toggleSidebar(el));
        Object.assign(window, { toggleSidebar });
      }, script);
      return {
        drawer: page.locator(".klods-sidebar"),
        toggle: page.getByRole("button", { name: "Toggle sidebar" }),
        more: page.getByRole("button", { name: "More pages" }),
      };
    }

    test("doesn't scroll the page when it closes", async ({ page }) => {
      const { drawer, toggle } = await openPage(page);
      await toggle.click();
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.mouse.click(345, 300);
      await expect(drawer).toBeHidden();
      expect(await page.evaluate(() => window.scrollY)).toBe(400);
    });

    test("closes with Escape wherever the focus is, but after a dialog", async ({ page }) => {
      const { drawer, toggle } = await openPage(page);
      await toggle.click();
      await drawer.getByText("Only words").click();
      await expect(page.locator("body")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();

      await toggle.click();
      await page.evaluate(() => {
        const dialog = document.body.appendChild(document.createElement("dialog"));
        dialog.append("Sure?");
        dialog.showModal();
      });
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await expect(drawer).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
    });

    test("closes with a tap beside it when it was opened from the page itself", async ({ page }) => {
      const { drawer } = await openPage(page);
      await page.evaluate(() => {
        const { toggleSidebar } = window as unknown as { toggleSidebar: (el: Element) => void };
        toggleSidebar(document.querySelector(".klods-page")!);
      });
      await expect(drawer).toBeVisible();
      await page.mouse.click(345, 300);
      await expect(drawer).toBeHidden();
    });

    test("isn't opened by More on a wide screen, where it's there already", async ({ page }) => {
      const { more } = await openPage(page);
      await page.setViewportSize({ width: 1000, height: 640 });
      // As in the docs, where the navigation is shown on any screen
      await page.addStyleTag({ content: ".klods-bottom-nav { display: grid }" });
      await more.click();
      await expect(more).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator(".klods-page")).not.toHaveAttribute("data-sidebar-open");
    });
  });
}

test("a page that goes behind a phone's notch keeps everything clear of it", async ({ page }) => {
  await openPhonePage(page);
  const session = await page.context().newCDPSession(page);
  await session.send(
    "Emulation.setSafeAreaInsetsOverride" as never,
    {
      insets: { top: 50, left: 47, right: 47, bottom: 34 },
    } as never
  );
  // Where the words are, inside each part's padding
  const inside = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const { top, left, right, bottom } = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        top: top + parseFloat(style.paddingTop),
        left: left + parseFloat(style.paddingLeft),
        right: innerWidth - right + parseFloat(style.paddingRight),
        bottom: innerHeight - bottom + parseFloat(style.paddingBottom),
      };
    });

  expect((await inside(".klods-header")).top).toBe(50);
  for (const part of [".klods-header", ".klods-content", ".klods-footer", ".klods-bottom-nav"]) {
    const { left, right } = await inside(part);
    expect(left, part).toBeGreaterThanOrEqual(47);
    expect(right, part).toBeGreaterThanOrEqual(47);
  }
  await page.getByRole("button", { name: "More pages" }).click();
  const drawer = await inside(".klods-sidebar");
  expect(drawer.top).toBeGreaterThanOrEqual(50);
  expect(drawer.left).toBeGreaterThanOrEqual(47);
  expect(drawer.bottom).toBeGreaterThanOrEqual(34);

  // Without a header or the navigation, the page leaves the room itself
  await page.keyboard.press("Escape");
  await page.evaluate(() => document.querySelectorAll(".klods-header, .klods-bottom-nav").forEach((el) => el.remove()));
  await expect(page.locator(".klods-page")).toHaveCSS("padding-top", "50px");
  await expect(page.locator(".klods-page")).toHaveCSS("padding-bottom", "34px");
  await expect(page.locator(".klods-toast-region")).toHaveCount(0);
});

test("a switch that saves itself sends only its own value, by mouse or keyboard", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const example = page.locator("#form-switch-that-saves-itself");
  await example.evaluate((el) => {
    el.addEventListener(
      "submit",
      (e) => {
        const { submitter, target } = e as SubmitEvent & { target: HTMLFormElement };
        el.setAttribute("data-sent", new URLSearchParams(new FormData(target, submitter) as never).toString());
      },
      { capture: true }
    );
  });
  const summary = example.getByRole("switch", { name: "Weekly summary", exact: true });
  await expect(summary).toHaveAccessibleDescription("An email every Monday, with what changed.");
  await expect(summary).toBeChecked();

  await summary.click();
  await expect(example).toHaveAttribute("data-sent", "summary=false");
  await expect(summary).not.toBeChecked();

  const profile = example.getByRole("switch", { name: "Public profile", exact: true });
  await profile.press("Space");
  await expect(example).toHaveAttribute("data-sent", "public=true");
  await expect(profile).toBeChecked();
});

test("switches, segments and quiet details are easy to press on a touch screen", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 740 } });
  const page = await context.newPage();
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  for (const selector of [
    "#form-switch .klods-switch",
    "#form-switch-that-saves-itself .klods-switch",
    "#segmented-control .klods-segmented__option",
    "#segmented-control-made-of-links .klods-segmented__option",
    "#details-like-a-small-button summary",
    "#details-only-a-few-words summary",
  ]) {
    const box = await page.locator(`${selector}`).first().boundingBox();
    expect(box?.height, selector).toBeGreaterThanOrEqual(44);
  }
  await context.close();
});

test("the chevron on quiet details shows in a dark contrast theme", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
  const box = await showHtml(
    page,
    ["button", "plain"]
      .map((kind) => `<details class="klods-details klods-details--${kind}"><summary>More</summary></details>`)
      .join("")
  );
  for (const summary of await box.locator("summary").all()) {
    const chevron = await summary.evaluate((el) => getComputedStyle(el, "::after").backgroundColor);
    expect(chevron).toBe("rgb(255, 255, 255)");
  }
});

test("switches that save themselves are stacked in a modal, as other switches are", async ({ page }) => {
  const box = await showHtml(
    page,
    `<div class="klods-modal__body">${["Sound", "Music"]
      .map(
        (name) =>
          `<button type="button" role="switch" aria-checked="true" class="klods-switch"><span class="klods-switch__track"></span><span class="klods-switch__label">${name}</span></button>`
      )
      .join("")}</div>`
  );
  await expect(box.locator(".klods-modal__body")).toHaveCSS("display", "flex");
  const [sound, music] = await Promise.all(
    ["Sound", "Music"].map((name) => box.getByRole("switch", { name }).boundingBox())
  );
  expect(music!.y).toBeGreaterThan(sound!.y + sound!.height);
});

test("bars are drawn by render() and from HTML alike, and follow the reading direction", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  // The docs page is put together with render()
  const bar = page.locator("#bars .klods-bar").nth(1);
  const edges = () =>
    bar.evaluate((el) => {
      const track = el.querySelector(".klods-bar__track")!.getBoundingClientRect();
      const fill = el.querySelector(".klods-bar__fill")!.getBoundingClientRect();
      return { left: fill.left - track.left, right: track.right - fill.right, share: fill.width / track.width };
    });
  const ltr = await edges();
  expect(ltr.share).toBeCloseTo(186 / 412, 2);
  expect(ltr.left).toBeCloseTo(0, 0);

  await page.locator("html").evaluate((el) => (el.dir = "rtl"));
  const rtl = await edges();
  expect(rtl.right).toBeCloseTo(0, 0);

  const html = await bar.evaluate((el) => el.outerHTML);
  const box = await showHtml(page, html);
  expect((await box.locator(".klods-bar__fill").boundingBox())?.width).toBeGreaterThan(0);
});

test("a donut's list goes beside it, or underneath when there's no room", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const boxOf = async (name: string) => (await page.locator(`#donut .klods-${name}`).boundingBox())!;
  const beside = [await boxOf("donut"), await boxOf("chart-list")] as const;
  expect(beside[1].x).toBeGreaterThan(beside[0].x + beside[0].width);

  await page.setViewportSize({ width: 360, height: 740 });
  const under = [await boxOf("donut"), await boxOf("chart-list")] as const;
  expect(under[1].y).toBeGreaterThan(under[0].y + under[0].height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("a donut's slices are links, but Tab only goes to the ones in its list", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const example = page.locator("#donut-links-and-the-rest");
  const slice = example.locator(".klods-donut a").first();
  // On the band itself, a little clockwise from the top
  const ring = (await example.locator(".klods-donut__ring").boundingBox())!;
  const hit = await page.evaluate(
    ([x, y]) => {
      window.scrollTo(0, y! - 300);
      return document.elementFromPoint(x!, 300)?.closest("a")?.textContent;
    },
    [ring.x + ring.width * 0.6, ring.y + ring.height * 0.085 + (await page.evaluate(() => window.scrollY))]
  );
  expect(hit).toBe("Denmark: 38%");

  await slice.evaluate((el) => el.closest(".klods-chart-pair")!.setAttribute("tabindex", "-1"));
  await example.locator(".klods-chart-pair").focus();
  await page.keyboard.press("Tab");
  await expect(example.locator(".klods-chart-list a").first()).toBeFocused();
});

test("a long amount stays inside a donut's ring", async ({ page }) => {
  const amount = "12.345,67\u00a0kr.";
  const box = await showHtml(
    page,
    `<div class="klods-donut klods-donut--long"><svg viewBox="0 0 200 200" class="klods-donut__ring"></svg><div class="klods-donut__middle"><div class="klods-stat"><span class="klods-stat__label">Spent</span><span class="klods-stat__value">${amount}</span></div></div></div>`
  );
  const ring = (await box.locator(".klods-donut__ring").boundingBox())!;
  const value = (await box.locator(".klods-stat__value").boundingBox())!;
  // The hole is 142 of the SVG's 200 across
  expect(value.width).toBeLessThan(ring.width * 0.68);
});

test("a donut keeps its own width beside its list", async ({ page }) => {
  const box = await showHtml(
    page,
    '<div class="klods-chart-pair"><div class="klods-donut" style="width: 20rem"></div><ul class="klods-chart-list"><li>Wool</li></ul></div>'
  );
  expect((await box.locator(".klods-donut").boundingBox())!.width).toBe(320);
});

test("a chart list's spots of color are printed", async ({ page }) => {
  // Browsers leave backgrounds out on paper, unless they're asked not to
  const box = await showHtml(page, '<span class="klods-chart-list__key klods-chart-color-1"></span>');
  await expect(box.locator("span")).toHaveCSS("print-color-adjust", "exact");
});

test("pointing at a chart says what's there, and never past its sides", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const chart = page.locator("#column-chart-links .klods-chart");
  await chart.scrollIntoViewIfNeeded();
  const box = (await chart.boundingBox())!;
  const columns = chart.locator(".klods-chart__item");
  for (let i = 0; i < (await columns.count()); i++) {
    const words = columns.nth(i).locator(".klods-chart__words");
    await expect(words).toHaveCSS("opacity", "0");
    await columns.nth(i).hover();
    await expect(words).toHaveCSS("opacity", "1");
    const { x, width } = (await words.boundingBox())!;
    // Give or take rounding
    expect(x).toBeGreaterThan(box.x - 0.5);
    expect(x + width).toBeLessThan(box.x + box.width + 0.5);
  }
  await expect(columns.last().locator(".klods-chart__words")).toHaveText("April 2026: €1075");
  await page.mouse.move(0, 0);
  await columns.first().focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(columns.first().locator(".klods-chart__words")).toHaveCSS("opacity", "1");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("each of many days in a chart can be pointed at, though their dots overlap", async ({ page }) => {
  const day = (i: number) =>
    `<li><div class="klods-chart__item" id="day-${i}"><svg class="klods-chart__shapes"><circle class="klods-line-chart__dot" cx="50%" cy="50%" r="5"/></svg></div></li>`;
  const items = Array.from({ length: 90 }, (_, i) => day(i)).join("");
  await showHtml(
    page,
    `<div class="klods-chart klods-line-chart" style="width: 300px"><div class="klods-chart__plot"><ul class="klods-chart__items">${items}</ul></div></div>`
  );
  for (const i of [0, 40, 89]) {
    const found = await page.locator(`#day-${i}`).evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return document.elementFromPoint(x + width / 2, y + height / 2)?.id;
    });
    expect(found).toBe(`day-${i}`);
  }
});

test("names under columns shorten to a letter when there's no room", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const chart = page.locator("#column-chart .klods-chart");
  const rest = chart.locator(".klods-chart__rest").first();
  await expect(rest).toBeVisible();
  await chart.evaluate((el: HTMLElement) => (el.style.width = "12rem"));
  await expect(rest).toBeHidden();
  await expect(chart.locator(".klods-chart__label").first()).toBeVisible();
});

test("longer names under columns never run into each other", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  const chart = page.locator("#column-chart .klods-chart");
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  // As the builder writes them
  await chart.evaluate((el, names) => {
    const items = [...el.querySelectorAll(".klods-chart__items > li")];
    items.slice(names.length).forEach((item) => item.remove());
    items.slice(0, names.length).forEach((item, i) => {
      const rest = item.querySelector(".klods-chart__rest")!;
      rest.classList.add("klods-chart__rest--long");
      rest.textContent = names[i]!.slice(1);
      rest.previousSibling!.textContent = names[i]![0]!;
    });
  }, days);
  const count = await chart.locator(".klods-chart__name").count();
  expect(count).toBeGreaterThan(4);
  for (const theme of ["light", "playful", "brutalist"]) {
    await page.evaluate((name) => document.documentElement.setAttribute("data-theme", name), theme);
    for (let width = 280; width <= 800; width += 40) {
      await chart.evaluate((el: HTMLElement, px) => (el.style.width = `${px}px`), width);
      const cutOff = await chart
        .locator(".klods-chart__name")
        .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.textContent));
      expect(cutOff, `${theme}, ${width}px`).toEqual([]);
    }
  }
});

test("amounts up the side are level with their lines", async ({ page }) => {
  await page.goto("/klods/docs/", { waitUntil: "networkidle" });
  for (const id of ["column-chart-below-zero", "line-chart-not-from-zero"]) {
    const middles = (selector: string) =>
      page.locator(`#${id} ${selector}`).evaluateAll((els) =>
        els
          .map((el) => el.getBoundingClientRect())
          .map(({ y, height }) => y + height / 2)
          .sort((a, b) => a - b)
      );
    const amounts = await middles(".klods-chart__axis text");
    const lines = await middles(".klods-chart__line");
    expect(amounts).toHaveLength(lines.length);
    amounts.forEach((y, i) => expect(Math.abs(y - lines[i]!)).toBeLessThan(2));
  }
});
