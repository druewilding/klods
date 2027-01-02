# klods

> Tiny, themeable pieces that snap together like lego.

<a href="https://www.druewilding.com/klods/">
  <img src="apps/docs/public/social.jpg" width="1200" alt="klods: build with bricks, beside a pile of screenshots of sites and apps made with it" />
</a>

`klods` (Danish for _brick_) is a component kit: a stylesheet you can use on its own, and
builders for TypeScript and Ruby that write the HTML for you.

🧱 **[See what klods can do →](https://www.druewilding.com/klods/)**
&nbsp;&nbsp;
📖 **[Live docs →](https://www.druewilding.com/klods/docs/)**
&nbsp;&nbsp;
🎨 **[Vanilla HTML demo →](https://www.druewilding.com/klods/vanilla.html)**

## Quick start

### CDN — no build step

```html
<link rel="stylesheet" href="https://unpkg.com/klods-css@2/dist/klods.min.css" />
```

Then drop in BEM classes — `klods-button--primary`, `klods-card`, `klods-table--striped`, … See
the [vanilla demo](https://www.druewilding.com/klods/vanilla.html) for a full example. `@2` brings in fixes and new features, but not breaking changes.

The sidebar and menu on phones, and copy buttons, also need a small script:

```html
<script src="https://unpkg.com/klods-css@2/dist/klods.js"></script>
```

### npm

```sh
npm install klods-css klods-js
```

```ts
import "klods-css";
import { card, cardBody, cardTitle, content, footer, header, page, sidebar } from "klods-js";

page({ sidebar: true, stickyHeader: true }, [
  header("My App"),
  sidebar("…"),
  content(card([cardTitle("Welcome"), cardBody("Snap blocks together.")])),
  footer("© 2026"),
]).render(document.body);
```

Every builder accepts three call shapes — pick the shortest that fits:

```ts
cardTitle("Install"); // children only
cardTitle({ class: "x" }, "Install"); // props + children
cardTitle(); // empty
```

There are also tag shortcuts for plain HTML — `code`, `pre`, `p`, `ul`, `li`, `strong`, `em`, `h1`–`h6`, … — so the lego stays bumpy:

```ts
import { code, li, p, pre, ul } from "klods-js";

p({ class: "klods-muted" }, ["Run ", code("npm i klods-js"), " to get started."]);
ul([li("Tiny"), li("Themeable"), li("SSR-ready")]);
```

Charts are builders like any other:

```ts
import { columnChart } from "klods-js";

columnChart({
  label: "Books read each month",
  items: [
    { label: "Jan", value: 4, amount: "4 books" },
    { label: "Feb", value: 2, amount: "2 books" },
    { label: "Mar", value: 5, amount: "5 books" },
  ],
});
```

### Ruby / Rails

```ruby
# Gemfile
gem "klods-ruby"
```

```sh
bundle install
```

The Railtie automatically makes all builders available in every ERB view:

```erb
<%= stack({ gap: 4 }, [
  card([card_title("Hello"), card_body("Built with klods-ruby.")]),
  button({ variant: "primary" }, "Get started"),
]) %>
```

No imports, and no JavaScript to write. See the [klods-ruby repo](https://github.com/druewilding/klods-ruby) for full docs, including how to use it with a strict content security policy.

## Features

- **No build step** — most of klods works with plain HTML and one `<link>` tag. Pieces that open, close or switch, like modals, tabs, menus and toasts, need JavaScript, which the builders take care of.
- **Typed builders** — `button({ variant: "primary" }, "Save")` generates the right markup automatically, with full TypeScript autocompletion.
- **Charts** — bars, columns, lines, sparklines and donuts, in the theme's colors, with no chart library. See them in [the docs](https://www.druewilding.com/klods/docs/#bars).
- **Themeable** — follows the visitor's light or dark setting out of the box, with four built-in themes to choose instead (`light`, `dark`, `playful`, `brutalist`); override anything with CSS custom properties.
- **Any highlighter** — code colors work with highlight.js, Rouge (Jekyll), Pygments and Chroma (Hugo) out of the box.
- **Cascade layers** — klods lives inside `@layer klods.*` so your own styles always win without needing `!important`.
- **SSR-ready** — every builder has a `.toString()` that returns valid HTML, so it works in Node, Rails, or any server-side template.

## Made with klods

- [druewilding.com](https://www.druewilding.com/) — a blog and portfolio, in a new color every day
- [Graft](https://www.druewilding.com/graft/) — a git client for macOS, Windows and Linux
- [Tuppence](https://tuppence.druewilding.com/) — a money tracker, made with Rails and klods-ruby
- [dayglow](https://www.druewilding.com/dayglow/) — a dashboard for a second screen
- [KnitThis](https://www.druewilding.com/knitthis/) — knitting and crochet patterns, one step at a time

There are more [on the landing page](https://www.druewilding.com/klods/#used-in).

## Packages

| Package                                                   | Registry                                                                                  | Description                                           |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [`klods-css`](packages/klods-css)                         | [![npm](https://img.shields.io/npm/v/klods-css)](https://www.npmjs.com/package/klods-css) | The stylesheet. Use it on its own.                    |
| [`klods-js`](packages/klods-js)                           | [![npm](https://img.shields.io/npm/v/klods-js)](https://www.npmjs.com/package/klods-js)   | TypeScript builder API (ESM/CJS/UMD).                 |
| [`klods-ruby`](https://github.com/druewilding/klods-ruby) | [![gem](https://img.shields.io/gem/v/klods-ruby)](https://rubygems.org/gems/klods-ruby)   | Ruby builder API — same components in Rails/ERB/HAML. |
| [`apps/docs`](apps/docs)                                  |                                                                                           | Self-generating documentation site.                   |

## Contributing

Bug reports, ideas and pull requests are all welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says how to get set up, how klods is put together and how to run the tests, and the [roadmap](ROADMAP.md) has what's planned.

```sh
npm install
npm run dev      # the docs at http://localhost:5173/docs/
```

## License

MIT © Drue Wilding
