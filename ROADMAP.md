# klods — roadmap

A phased plan for getting klods from "scaffold that works" to "stable v1 you can build real apps with". Each phase ships a meaningful, releasable improvement; phases roughly correspond to minor versions.

**Now:** phases 0–5 and 9–12 are done. All of it is released in [klods-css](https://www.npmjs.com/package/klods-css), [klods-js](https://www.npmjs.com/package/klods-js) and [klods-ruby](https://rubygems.org/gems/klods-ruby). See [Next up](#next-up) for what's planned.

## Phase 0 — v0 → v1.0 (done ✅)

Monorepo, `klods-css` with layout / utilities / first components, `klods-js` TS builders, self-generating docs, 6 passing tests, three working themes (`dark`, `playful`, `brutalist`). Shipped as **v1.0.0** with the GitHub repo (`druewilding/klods`), Actions CI, Changesets, and npm publishing all set up from day one.

---

## Phase 1 — Ship publicly (done ✅)

1. ✅ **Plain-HTML demo page** in the docs (`/vanilla.html`) — no-JS path using only BEM classes.
2. ✅ **Git repo** initialized and pushed to `druewilding/klods`.
3. ✅ **GitHub Actions CI** — lint + format check + test + build on every PR (`ci.yml`).
4. ✅ **Release Please** for independent versioning of `klods-css` and `klods-js`. It runs when started by hand (`release-please.yml`), and each release is published from `release.yml`.
5. ✅ **Published to npm** — `klods-css` and `klods-js` live.
6. ✅ **Deploy docs** to GitHub Pages from `apps/docs/dist` via Actions (`docs.yml`).
7. ✅ **README polish** — screenshot, one-liner installer, the "lego" pitch.

**Outcome:** anyone can `npm install klods-js klods-css` or `<link>` the CSS today.

---

## Post-Phase-1 additions (klods-js v1.1 – v1.10)

Components and features added incrementally before moving to full form support:

- **v1.1** — `box` component
- **v1.2** — `stickyHeader` layout modifier
- **v1.3** — `fill` and `push` utilities
- **v1.4** — `toc`, `tocItem`, `tocLink` (table of contents component)
- **v1.5** — `section` layout component; `buttonGroup` with pill styling and `aria-pressed` support; `prose`, `lead`, `muted` text components; `row({ inline })` variant; URL-persistent theme switcher on docs and vanilla.html; tinted alert backgrounds via `color-mix()`; `sidebarPosition: "leading" | "trailing"` (RTL-friendly replacement for `sidebarRight`)
- **v1.6** — Trailing-sidebar support landed in JS builders.
- **v1.7** — Form components (Phase 2 — see below).
- **v1.8** — `text-center` utility.
- **v1.9** — Responsive layout, mobile sidebar drawer, hamburger nav (Phase 2b — see below).
- **v1.10** — Hamburger SVG bundled directly in `klods-css` so the no-JS path keeps zero JS.

---

## Phase 2 — Forms wave (done ✅)

Forms are the highest-value missing piece for real apps.

1. ✅ **CSS BEM**: `klods-form`, `klods-field`, `klods-label`, `klods-input`, `klods-select`, `klods-textarea`, `klods-checkbox`, `klods-radio`, `klods-switch`, `klods-help`, `klods-error`. Modifiers for size (`--sm` / `--lg`) and state (`--invalid`); inline vs stacked.
2. ✅ **Builders**: `form`, `field({ label, help, error, required }, input(...))` — `field` is opinionated and handles label association, `aria-describedby` for help, `aria-invalid` for errors. Plus `input`, `select`, `option`, `textarea`, `checkbox`, `radio`, `radioGroup`, `switch`.
3. ✅ **A11y baked in** — auto-generated `id`s when missing, `for` / `aria-labelledby` linking, focus styles using accent color.
4. ✅ **Examples**: a contact form, a settings panel, a search bar with button.

**Outcome:** klods covers ~80% of typical app screens.

---

## Phase 2b — Responsive / mobile (done ✅)

Shipped across **klods-js v1.9 / klods-css v1.10–v1.12**.

1. ✅ **Layout breakpoints** — responsive spacing and column behavior so `klods-page`, `klods-header`, `klods-sidebar`, and `klods-content` stack sensibly on small screens.
2. ✅ **Sidebar collapse** — sidebar hidden by default on mobile; `data-sidebar-open` toggle (JS helper `toggleSidebar` + CSS) reveals it as a drawer. Works in vanilla HTML too via the small JS file shipped from `klods-css`.
3. ✅ **Form fields** — full-width on mobile by default; tap targets meet WCAG 2.5.8 (24 × 24 px).
4. ✅ **Navigation** — `klods-nav--collapse` modifier with hamburger toggle (`navToggle` builder + `toggleNav` helper). Hamburger SVG ships directly in `klods-css` so it works no-JS.
5. ✅ **Tables** — `tableWrap` provides a horizontal scroll wrapper for narrow viewports.
6. ✅ **Docs** — the docs site itself is fully usable on a phone.

**Outcome:** klods is production-ready for mobile-first apps.

---

## Phase 2c — Builder ergonomics (done ✅, klods-js v2.0)

A focused DX pass on the TypeScript builders. **Breaking change** — hence the v2 bump.

1. ✅ **Optional props arg** — every builder and `el()` accepts `(children)` directly, so `cardTitle("Install")` replaces `cardTitle({}, "Install")`. Detected at runtime via plain-prototype check, so class instances (`Date`, `URL`, …) still pass through as children.
2. ✅ **HTML tag shortcuts** — new `html.ts` module exports tag-named builders (`code`, `pre`, `p`, `span`, `ul`, `li`, `strong`, `h1`–`h6`, …) so `code("npm i klods-js")` replaces `el("code", "npm i klods-js")`. Names that collide with klods components (`nav`, `button`, `form`, `header`, `footer`, `section`, `table`, …) are intentionally not re-exported — use the BEM component or `el("nav", …)` for the unstyled native element.
3. ✅ **Void-tag safety** — `KlodsNode` constructor strips children for void tags (`img`, `br`, `hr`, `input`, …) so `.render()` and `.toString()` stay in sync.
4. ✅ **Docs sweep** — every example in `apps/docs` rewritten to use the new shapes; the docs are the proof-of-style.

---

## Phase 3 — Interactive components

Native-first; smallest possible JS.

1. ✅ **Modal** — native `<dialog>` + `showModal()`. Builder `modal(...)` with `modalTitle`, `modalBody`, `modalActions`, `modalClose`. Tiny `openModal(el)` / `closeModal(el)` helpers. CSS handles backdrop + animation.
2. ✅ **Tabs** — full ARIA tabs widget with keyboard navigation (arrow keys, Home, End). `tabs([tabPanel({ label }, ...)])` wires up tablist, roles, and show/hide. Scoped `--klods-tabs-active` token so themes can override the active color independently of accent.
3. ✅ **Breadcrumbs** — `breadcrumbs([crumb({ href }, "Home"), crumb("Now")])`.
4. ✅ **Toast** — `showToast({ variant: "success" }, "Saved.")` with a fixed `.klods-toast-region` mount point and auto-dismiss. `clearToasts()` helper for cleanup.
5. ✅ **Tooltip** — using the popover API (`[popover]`) where supported, no positioning library.
6. ✅ **Disclosure** — `details()` and `summary()` builders over the native `<details>` / `<summary>` elements, styled with `.klods-details`. No JS required.

**Outcome:** v0.3 — all the "interactive bits" people expect.

---

## Phase 4 — Data display

1. ✅ **Table** — `klods-table` component with docs examples.
2. ✅ **List** — `list`, `listItem` with leading / trailing slot conventions and `href` support for full-row navigation links.
3. ✅ **Built-in icons** — `packages/klods-js/src/icons.ts`, which started with 19 builders (`checkCircleIcon`, `chevDownIcon`, `chevLeftIcon`, `chevRightIcon`, `chevUpIcon`, `closeIcon`, `copyIcon`, `dangerCircleIcon`, `editIcon`, `externalLinkIcon`, `eyeIcon`, `eyeOffIcon`, `infoCircleIcon`, `menuIcon`, `plusIcon`, `searchIcon`, `trashIcon`, `userIcon`, `warningIcon`) and now has 25 (see Phase 9). All use `makeIcon` factory; inherit color via `currentColor`; three sizes (small / medium / large); optional accessible label. New Icons section in docs.
4. ✅ **Description list** — `dl`, `dt`, `dd`.
5. ✅ **Avatar** — image with fallback initials, sizes.
6. ✅ **Code helpers** — `inlineCode` (`.klods-code`), `codeBlock` (`.klods-pre`), `kbd` (`.klods-kbd`), `samp` (`.klods-samp`), `varEl` (`.klods-var`).

---

## Phase 4b — klods-ruby (done ✅)

A Ruby gem that provides the same builder API as `klods-js` — same component names, same call shapes, same HTML output — so Ruby developers can use klods in any Ruby project (Rails, Sinatra, plain ERB, HAML) without touching JavaScript.

**Repo:** [`druewilding/klods-ruby`](https://github.com/druewilding/klods-ruby) — separate repository, separate gem release cycle. The contract between the two packages is the CSS class names (`klods-card`, `klods-list__item`, etc.), which never change without a major version bump on both sides.

All builders use `camelCase` → `snake_case`, otherwise 1-to-1 with TypeScript. Same three call shapes. Every builder returns a `Klods::Node`; in Rails the Railtie automatically makes all builders available in every ERB view and treats `Klods::Node` as HTML-safe with no extra work from the developer.

1. ✅ All components ported: card, button, badge, alert, list, breadcrumbs, tabs, form (field/input/select/checkbox/radio/radio_group/switch_input), modal, tooltip, toast, avatar, nav, table, details, dl, code helpers, box, prose, layout (page/header/sidebar/content/footer/stack/cluster/row/grid/center/spread), utilities (push/fill), sidebar_toggle, toc, icons
2. ✅ RSpec coverage
3. ✅ Railtie — prepends `RailsSafety` onto `Klods::Node` so `to_s` returns `html_safe`; includes `Klods::Builders` into `ActionView` so all builders are available in ERB with no imports
4. ✅ StandardRB enforced in CI
5. ✅ Release Please automation — `feat:`/`fix:` commits open a Release PR that publishes to RubyGems on merge
6. ✅ Published to RubyGems as [`klods-ruby`](https://rubygems.org/gems/klods-ruby)
7. ✅ `rails-server-template` — [`druewilding/rails-server-template`](https://github.com/druewilding/rails-server-template) smoke-tests the Railtie in a real Rails 7 app with page layout, sidebar, TOC, and API endpoint
8. ✅ **SSR-friendly interactive components** — modal, tabs, tooltip, and toast all emit self-contained inline event handlers (`onclick`, `onmouseenter`, etc.) so they work without any client-side JS bundle. The JS is vanilla, minimal, and mirrors the klods-js behavior exactly.
9. ✅ **Auto-generated Ruby tabs** — every component example in the klods docs site shows a Ruby pane auto-translated from the TypeScript source via `ruby-gen.ts`.
10. ✅ **Opinionated self-wiring builders** — `modal_trigger`, `modal_dismiss`, `modal_close`, `toast_trigger`, `clear_toasts_trigger` wire their own event handlers automatically, so call sites need no `onclick` attributes.
11. ✅ **Strict content security policies** — from klods-ruby 2.0.0, `Klods.inline_js = false` writes data attributes instead of inline event handlers, and a small script that comes with the gem listens for them.

**Imperative helper functions intentionally omitted** (DOM APIs with no server-side equivalent): `toggleNav`, `toggleSidebar`, `openModal`, `closeModal`, `activateTab`, `showToast`, `clearToasts`. SSR-friendly alternatives are provided: `toast_trigger` / `clear_toasts_trigger` replace `showToast` / `clearToasts`; `modal_trigger` replaces the need to call `openModal` manually.

---

## Phase 4c — Button as link (done ✅)

Both `klods-js` and `klods-ruby` needed a way to render a button-styled link. The CSS-only path was the right answer — the BEM class does all the styling work, so `a({ class: "klods-button" }, "Go")` works today and the same applies in klods-ruby with `a(class: "klods-button")`. No builder change needed; documented as the canonical pattern.

---

## Phase 5 — Theming polish & DX (done ✅)

1. ✅ **Theme builder page** in the docs — color pickers and text inputs for all `--klods-*` tokens mutate the live page in real time; a copy-to-clipboard textarea outputs a ready-to-paste `:root {}` block. Color inputs support both the native color picker and direct hex typing/pasting (bidirectional sync). A live preview card shows cards, buttons, badges, and all four alert variants updating instantly.
2. ✅ **Per-component theming guide** — scoped tokens added for card (`--klods-card-bg/border/radius`), button (`--klods-button-bg/fg/border/radius`), badge (`--klods-badge-bg/fg`), and modal (`--klods-modal-bg/radius`). Each falls back to the corresponding global token so there are zero breaking changes. Tabs, tooltip, and code syntax tokens already existed. Docs section added with a live side-by-side demo and full token reference.
3. ✅ **Reduced motion** — `prefers-reduced-motion: reduce` sets `--klods-transition: 0ms` in `@layer klods.tokens`, eliminating all transitions in one place. Modal `::backdrop` gets an explicit `transition: none` for safety with `allow-discrete`.
4. ✅ **Print styles** — `@layer klods.print` (last in the cascade stack, wins without `!important`). Hides sidebar, nav toggle, modals, toasts, tooltips; collapses sidebar grid; removes sticky headers; expands closed `<details>`; removes shadows; adds `break-inside: avoid` on cards and list items.
5. ✅ **Density modifier** — `[data-density="compact"]` in `@layer klods.tokens` drops all `--klods-space-*` tokens to ~75% of defaults. Inherits via CSS custom properties so it works on `<html>` or any container.

---

## Phase 6 — Distribution & integrations

1. **CDN-friendly UMD bundle** — already built; add a `<script>`-tag example in docs and pin a jsDelivr / unpkg URL.
2. **Tailwind preset** (optional) — exports spacing / color tokens as a Tailwind config.
3. **Rails example app** — [`druewilding/rails-server-template`](https://github.com/druewilding/rails-server-template) already smoke-tests klods-ruby in a real Rails 8 app (page layout, sidebar, TOC, API endpoint). The original `examples/rails-todo` plan is superseded by this; a more feature-complete standalone demo may follow.
4. **Express / HTML example app** — [`druewilding/express-server-template`](https://github.com/druewilding/express-server-template) demonstrates `klods-js` used server-side via `.toString()`. Supersedes the original `examples/express-ssr` plan.
5. **CodeSandbox templates** linked from the docs.
6. **Pre-rendered docs** ✅ — `vite-plugin-ssg.ts` builds `src/ssg.ts` as a Node CJS bundle after the browser build, renders the landing page and the docs with `.toString()`, and injects each into its HTML file (`dist/index.html` and `dist/docs/index.html`). The JS still runs on load and re-renders interactively; the pre-rendered markup gives immediate first paint and crawlable content. Uses the klods-native `.toString()` SSR path — no extra dependencies.

---

## Phase 7 — Quality & longevity

1. ✅ **Visual regression tests** — Playwright screenshots every docs example in every theme, plus open menus, open dialogs and the landing page's demo; 596 baseline PNGs. They run in Linux, in Playwright's Docker image, both locally (`npm run test:visual`) and on GitHub, so the snapshots match everywhere. PRs and pushes to main both test all 4 themes. External images are stubbed so screenshots are fully deterministic.
2. ✅ **a11y audit** — axe-core (via `@axe-core/playwright`) on every docs example in all 4 themes, always runs on every PR/push (~1.1m with 4 parallel workers). Real violations fixed: semantic color contrast tokens (`--klods-color-success-fg`, `--klods-color-danger-fg`, `--klods-color-warning-fg`, `--klods-color-info-fg`) added across all themes; link `color` tied to `--klods-color-link` token so theme overrides take effect. High contrast (`forced-colors: active`) works too: switches, chosen options, active links and tabs, and icons drawn with a background use the system's colors, with visual tests.
3. **Bundle-size budget** — fail CI if `klods-css` > 25 kB min or `klods-js` ESM > 15 kB min.
4. **Type tests** — `tsd` or `expect-type` to verify the public API never silently changes.
5. **Guides** in the repo:
   - ✅ **Contributing** — `CONTRIBUTING.md`: reporting a bug, getting set up, adding a component, running the tests, and pull request titles.
   - **Migration** — moving up to a new major version.

---

## Phase 9 — App pieces, from Graft (done ✅)

Everything [Graft](https://www.druewilding.com/graft/), a desktop git client, needed that a web page doesn't: built in Graft first, then moved into klods so any app can use it.

1. ✅ **Disabled buttons** — dimmed and `cursor: not-allowed`, as disabled inputs are, including a dialog's ✕.
2. ✅ **Textarea rows** — a textarea with `rows` is that tall; the minimum height only applies without it.
3. ✅ **Dialog backdrop** — `--klods-modal-backdrop` and `--klods-modal-backdrop-blur` tokens.
4. ✅ **Long dialogs** — the body scrolls, keeping the header and ✕ in view (`--klods-modal-max-height`). Its paragraphs, fields and tick boxes are evenly spaced.
5. ✅ **Spinner** — `spinner()`, a ring in `currentColor` that turns slower with reduced motion.
6. ✅ **Icons** — `branchIcon`, `branchPlusIcon`, `fetchIcon`, `folderIcon`, `downloadIcon` and `uploadIcon`, on the same 16 × 16 grid.
7. ✅ **Menu** — `menu`, `menuItem` (shortcut, disabled, submenu) and `menuSeparator`, plus `showMenu(event, items)` for right-click and dropdown menus: kept inside the window, with submenus and full keyboard support.
8. ✅ **Toolbar** — `toolbar`, `toolbarGroup` and `toolbarButton`: icons with short labels, counts with 99+, and a ▾ menu that right-clicking also opens. One stop for Tab, with ← and → between buttons.
9. ✅ **Input stack** — `inputStack`: inputs one above another in one frame, with one focus ring, like a commit's subject and description.
10. ✅ **Status bar** — `statusBar` and `statusBarItem`: a strip along the bottom, with text that ends in an ellipsis, icons or a spinner, and items that can be buttons.
11. ✅ **Long badges** — `truncate` keeps a badge on one line, ending long text with an ellipsis, for branch names and the like.
12. ✅ **Outline badges** — `outline` draws a ring and text in the variant's color, or in any color with `--klods-badge-color`.

Graft now uses klods' pieces in place of its own.

Along the way: the playful theme ships Comic Neue, so it looks the same everywhere, and the docs use US spelling throughout.

---

## Phase 11 — Step by step, from KnitThis

Pieces [KnitThis](https://www.druewilding.com/knitthis/), a knitting and crochet pattern app, made for itself on top of klods-css, moved into klods.

1. ✅ **Progress bar** — `progress()`, the browser's own `<progress>` as a thin rounded bar, in the accent or a status color. With no value, a short bar slides along it, slowly with reduced motion.
2. ✅ **Button sizes** — `klods-button--sm` and `--lg`, matching inputs, and `size: "small" | "large"` on `button()`, as for icons.
3. ✅ **Clickable card** — `card({ clickable: true })` with a `cardLink()` in the title, a link or button that covers the whole card, with buttons inside it that still work.
4. ✅ **Eyebrow** — `eyebrow()`, a small uppercase label above a title, muted or in the accent color, or a heading with `klods-eyebrow` on an `h2`.
5. ✅ **Step list** — `steps()` and `step({ done, current })`, a numbered list with done and current steps, for checklists and tutorials. A step can be a link or a button, to jump to it.
6. ✅ **Ghost danger button** — `ghost` and `danger` together, or `variant: "ghost-danger"`, for actions like Reset.
7. ✅ **Text utilities** — `klods-nowrap`, and `klods-line-clamp-1`, `-2` and `-3` to cut text off after that many lines.

KnitThis now uses klods' progress bar, button sizes and ghost danger button, and follows the latest klods-css 2.x. Since its redesign, its cards and steps have a look of their own.

---

## Phase 12 — Amounts and charts, from Tuppence (done ✅)

[Tuppence](https://tuppence.druewilding.com/), a money tracker, worked around a few things in klods and made pieces of its own. They've moved into klods.

1. ✅ **Toasts that wait for you** — they stay while you point at them or while something in them has focus, and longer messages stay longer. While a modal dialog is open, they're shown on top of it instead of behind it.
2. ✅ **Current links for screen readers** — `active` on `navLink` and `tocLink` sets `aria-current` too.
3. ✅ **Buttons for fingers** — at least 44px high on touch screens, where form fields are too.
4. ✅ **Amounts and lists** — `numeric` for numbers that line up, in tables too, `stat` for a big number, text in a status color that's readable in every theme, `note` for a quieter second line in list items, and `optgroup` for groups in a select.
5. ✅ **Navigation along the bottom** — `bottomNav`, with a few main pages within reach of a thumb on a phone, and a "More" button that opens the sidebar for the rest. Escape closes the sidebar now too.
6. ✅ **Small things** — `switchButton`, a switch that saves itself, `note` for a quieter second line on switches, `segmentedNav` for a segmented control made of links, and two quieter kinds of `details`.
7. ✅ **Chart colors and bars** — seven colors for each theme that can be told apart where they touch, `barList` for a bar chart that's also a list, and `bar` for one on its own.
8. ✅ **Donuts** — `donut`, a ring of slices with an amount in the middle, `chartList` for the same in words, and `chartPair` to put them side by side.
9. ✅ **Columns and lines** — `columnChart`, `lineChart` and a tiny `sparkline`, with round amounts up the side, and words when you point at them, all without JavaScript.
10. ✅ **Emoji avatars** — `avatar({ emoji })`, an emoji in a soft circle for things rather than people, and `color` to match a chart.
11. ✅ **Empty states** — `emptyState`, a picture, a few words and a button for a page with nothing in it, and a small one with the picture beside the words.
12. ✅ **Pagination** — `pagination`, links to the older and newer parts of a long list, with "Page 2 of 5" between them.
13. ✅ **Copy button** — `copyButton`, which copies some text or something on the page, and says "Copied" for a moment. `klods.js` can do it too, for plain HTML.
14. ✅ **Chat bubbles** — `chat`, `chatBubble` and `chatNote`, for showing a conversation, with names, pictures and colors to tell people apart, and `typingDots` for someone who's still typing.

All of it is in klods-ruby too, since 1.13.0.

---

## Phase 10 — Docs site (done ✅)

1. ✅ **Landing page** at [druewilding.com/klods](https://www.druewilding.com/klods/) — what klods is, a live demo app made of klods pieces, which its code puts together a piece at a time and then shows in each theme, four little apps in four themes, a dashboard of charts, three ways to build, where klods is used, with screenshots, and how to contribute.
2. ✅ **Docs at `/klods/docs/`** — links to the old address, like `/klods/#toolbar`, go on to the same section.
3. ✅ **One header and footer** on the landing page, the docs and the vanilla HTML demo, with the theme switch in the sidebar, where it also works on phones.

---

## Next up

1. **Phase 6 and 7 leftovers** — a bundle-size budget, type tests, CDN docs and CodeSandbox templates.
2. **Maybe later:**
   - Closable document tabs, like Graft's tab per repository
   - `shortcutLabel()`: ⌘ on a Mac, Ctrl elsewhere, next to `kbd`
   - A flush ghost button, whose text lines up with the page's edge, for back links
   - A sticky action bar along the bottom of a view, for the main buttons within reach of a thumb

---

## Phase 8 — v2.0 and beyond

`klods-js` had its builder-ergonomics rewrite in v2.0, and `klods-css` stays on its own track. The original "v1.0 stability promise" remains the spirit of this phase: when phases 3–7 are stable, both packages should be on stable APIs, stable class names, stable token names, and a real semver promise.

### Speculative / post-stable

- **Web-component wrappers** (`<klods-card>`) for users who want JS sugar without a build step.
- **`@klods/icons`** — a tiny, themeable SVG icon set sized to the spacing scale.
- **`@klods/recipes`** — copy-paste page templates (dashboard, marketing, blog, settings).
- **Optional JSX runtime** so the same builders can be written as `<page sidebar>…</page>`.

---

## Recommended ordering

The lowest-risk, highest-leverage path from here:

1. **Phase 7 leftovers (bundle budget, type tests)**, so each release stays honest.
2. **Phase 6 leftovers** once the API has settled.
3. **Stability sweep** — declare APIs, classes and tokens stable.

## Status

| Phase                   | Status                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 0                       | ✅ done                                                                                                               |
| 1                       | ✅ done                                                                                                               |
| Post-Phase-1            | ✅ done (v1.1–v1.10)                                                                                                  |
| 2 (forms)               | ✅ done                                                                                                               |
| 2b (responsive)         | ✅ done                                                                                                               |
| 2c (builder ergonomics) | ✅ done (klods-js v2.0)                                                                                               |
| 3 (interactive)         | ✅ done (modal, tabs, toast, tooltip, details)                                                                        |
| 4 (data)                | ✅ done                                                                                                               |
| 4b (klods-ruby)         | ✅ done (v1.0.0, druewilding/klods-ruby)                                                                              |
| 4c (button as link)     | ✅ done (CSS-only; documented `a.klods-button` pattern)                                                               |
| 5 (theming)             | ✅ done (theme builder, scoped tokens, reduced motion, print, density)                                                |
| 6                       | partial — rails-server-template, express-server-template and pre-rendered docs done; CDN docs and CodeSandbox to come |
| 7                       | partial — visual regression, a11y audit and contribution guide done; bundle budget, type tests, migration to come     |
| 8 (stability)           | ongoing                                                                                                               |
| 9 (app pieces)          | ✅ done (spinner, menu, toolbar, input stack, status bar, icons)                                                      |
| 10 (docs site)          | ✅ done (landing page, docs at /klods/docs/, shared header and footer)                                                |
| 11 (step by step)       | ✅ done (progress, button sizes, clickable card, eyebrow, step list, ghost danger, text utilities)                    |
| 12 (amounts and charts) | ✅ done (amounts, charts, bottom navigation, empty states, pagination, copy button, chat)                             |
