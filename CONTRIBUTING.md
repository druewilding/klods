# Contributing to klods

Thank you for wanting to help! klods is free and made in the open, and every bug report, idea and pull request makes it better, whatever its size.

## Reporting a bug or suggesting an idea

[Open an issue](https://github.com/druewilding/klods/issues). For a bug, it helps to know:

- what you did, what you expected, and what happened instead
- a small piece of HTML, TypeScript or Ruby that shows it, or a link to a page
- your versions of `klods-css` and `klods-js`, your browser, and the theme

If you're not sure whether something's a bug, open an issue anyway. Questions are welcome too. For an idea, say what you're trying to build. The [roadmap](ROADMAP.md) has what's already planned.

Bugs that only happen in Ruby belong in [klods-ruby](https://github.com/druewilding/klods-ruby/issues).

## Making a change

For anything bigger than a small fix, such as a new component, open an issue first, so we can agree on the idea before you spend time on it.

### Getting set up

You'll need Node.js 24 (`.node-version` says which).

```sh
npm install
npm run dev      # the docs at http://localhost:5173/docs/, reloading as you change things
npm run build    # the CSS, then the builders, then the docs
npm test         # unit tests for klods-js and the docs
```

### How klods is put together

- **`packages/klods-css`** has the styles, in SCSS
- **`packages/klods-js`** has the builders, in TypeScript
- **`apps/docs`** has the docs and the landing page, which are made with klods themselves

**Every component has three things:** its CSS, a builder, and an example in the docs. The docs run each example and show the code that made it, so they're the proof that it works.

### Adding a component

`eyebrow` is a small one to copy from.

1. **The CSS** goes in `packages/klods-css/src/components/_<name>.scss`, inside `@layer klods.components`. Add a `@use` line for it in `src/_components.scss`.
2. **The builder** goes in `packages/klods-js/src/components/<name>.ts`. Export it from `src/components.ts`. If it does more than add class names, give it a test in `packages/klods-js/test`.
3. **The example** goes in `apps/docs/src/pages/components/<name>.ts`, or `charts/` for a chart. Show every variant.
4. **The screenshots** of your example are saved by the [visual tests](#visual-tests).

[CLAUDE.md](CLAUDE.md) has all the details: naming, icons, the shapes a builder can be called in, and how the docs work. It's written for AI assistants, but it's just as useful for people.

A few ground rules keep klods snapping together:

- **Use design tokens** (`var(--klods-*)`), never fixed colors or sizes, so that every theme works.
- **Never use `!important`.** People's own CSS should always win.
- **Name classes with BEM:** `klods-card`, `klods-card__title`, `klods-card--clickable`.
- **Make it work for everyone:** with a keyboard, a screen reader, high contrast and reduced motion.
- **Write in US English,** like "color" and "center".

### Before you open a pull request

GitHub runs these checks on every pull request, so it's quicker to run them yourself first:

```sh
npm run lint:check       # npm run lint fixes what it can
npm run format:check     # npm run format fixes it
npm run package:lint
npm run build
npm test
```

It also runs the accessibility and visual tests. If you can't run those yourself, open the pull request anyway, and say so.

#### Accessibility tests

These check every docs example and the landing page with [axe](https://github.com/dequelabs/axe-core), in four themes. They take about a minute, and look at the built docs, so run `npm run build` first.

```sh
cd apps/docs
npx playwright install chromium    # the first time
CI=true npm run test:a11y
```

`CI=true` starts a fresh server, instead of using one that's already running.

#### Visual tests

These take a screenshot of every docs example, and compare it with the saved one in `apps/docs/tests/visual/snapshots`. Each system draws text a little differently, so they always run in Linux, in [Playwright's Docker image](https://playwright.dev/docs/docker). That way your computer and GitHub make exactly the same pixels.

You need Docker. On a Mac, [OrbStack](https://orbstack.dev) is quick and light:

```sh
brew install --cask orbstack
```

Open OrbStack once to finish setting it up, then check that it works with `docker run --rm hello-world`. Docker Desktop works too.

Then build the docs, and run the tests:

```sh
npm run build
cd apps/docs

npm run test:visual:default    # only the default theme, which is quicker
npm run test:visual            # everything, in all 4 themes
npm run test:visual:update     # after a change you meant to make: save new screenshots
```

Look at the new screenshots, and commit them with your change. When a test fails, `npx playwright show-report` shows the old and new ones side by side.

<details>
<summary>More about the Docker image</summary>

The first run downloads it, which is about 2 GB. Its version always matches `@playwright/test`'s, so after Playwright is updated, the next run downloads a new one, and the screenshots may need saving again.

The image would draw most text in a Chinese font, so `tests/visual/fonts.conf` swaps in the Liberation fonts, which are as wide as Arial, Times and Courier.

</details>

### Pull request titles

Pull requests are squash-merged, so the title becomes the commit message, and [release-please](https://github.com/googleapis/release-please) builds each release's version and notes from it. Use a [conventional commit](https://www.conventionalcommits.org/) title, with the description starting with a capital letter:

- `feat: Add a donut chart` for something new
- `fix: Keep long words inside a card` for a bug fix
- `docs:`, `test:`, `refactor:`, `ci:` or `chore:` for everything else

A change that breaks something people rely on, like a class name, a token or a builder's props, needs a `BREAKING CHANGE: ` line at the end of the pull request's description, saying what changes for them.

Please don't edit a `CHANGELOG.md`, or the version in a `package.json`: release-please does that.

## Being kind

Be friendly and patient with each other. Everyone here is giving their own time to make something nice.
