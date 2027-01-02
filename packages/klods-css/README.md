# klods-css

<a href="https://www.druewilding.com/klods/">
  <img src="https://www.druewilding.com/klods/social.jpg" width="1200" alt="klods: build with bricks, beside a pile of screenshots of sites and apps made with it" />
</a>

The klods stylesheet. Drop it in any HTML page or Rails app.

```html
<link rel="stylesheet" href="https://unpkg.com/klods-css@2/dist/klods.min.css" />
```

`@2` brings in fixes and new features, but not breaking changes. The sidebar and menu on phones, and copy buttons, also need a small script:

```html
<script src="https://unpkg.com/klods-css@2/dist/klods.js"></script>
```

Modals, tabs, menus and toasts need JavaScript too, which the builders in [`klods-js`](https://www.npmjs.com/package/klods-js) take care of.

Or via npm:

```sh
npm install klods-css
```

```css
@import "klods-css";
```

The playful theme uses Comic Neue, a free font that comes with klods-css, in `dist/fonts`. Browsers only download it when the playful theme is used. If you copy `klods.css` somewhere yourself, copy the `fonts` folder next to it too, or playful falls back to Comic Sans or the system's own font.

See the [docs site](https://www.druewilding.com/klods/docs/) for the full reference.
