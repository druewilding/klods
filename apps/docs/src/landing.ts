// The landing page at /klods/: what klods is, a live demo, and where it's
// used, with links on to the docs and the vanilla HTML demo.
import type { KlodsNode } from "klods-js";
import {
  a,
  avatar,
  badge,
  branchIcon,
  button,
  card,
  cardBody,
  cardFooter,
  cardTitle,
  checkCircleIcon,
  cluster,
  code,
  content,
  div,
  downloadIcon,
  externalLinkIcon,
  folderIcon,
  grid,
  h1,
  h2,
  img,
  input,
  inputStack,
  lead,
  li,
  link,
  list,
  listItem,
  p,
  page,
  pre,
  raw,
  section,
  segmented,
  showToast,
  span,
  stack,
  status,
  statusBar,
  statusBarItem,
  strong,
  tabPanel,
  tabs,
  textarea,
  toolbar,
  toolbarButton,
  toolbarGroup,
  ul,
  uploadIcon,
} from "klods-js";

import hljs from "./hljs";
import { ghostLink, GITHUB, siteFooter, siteHeader, themeLink } from "./site-header.js";

// ── The demo ────────────────────────────────────────────────────────────

const CHANGES = [
  { file: "src/bricks.ts", change: "Changed", variant: "warning" },
  { file: "src/wall.ts", change: "Added", variant: "success" },
] as const;

const COMMITS = [
  { name: "Freja Holm", text: "Stack the bricks in a wall", when: "2 min ago", tag: "v2.3.0" },
  { name: "Mads Berg", text: "Give each brick two studs", when: "1 hour ago" },
  { name: "Sofie Lund", text: "Paint the bricks with tokens", when: "Yesterday" },
];

// A little git client, made only of klods pieces
function demoApp(): KlodsNode {
  return div({ class: "landing-app" }, [
    toolbar({ "aria-label": "Repository" }, [
      toolbarGroup(toolbarButton({ icon: folderIcon(), label: "Open" })),
      toolbarGroup([
        toolbarButton({ icon: branchIcon(), label: "Branch" }),
        toolbarButton({
          icon: downloadIcon(),
          label: "Pull",
          count: 3,
          countLabel: "3 to pull",
          onClick: () => showToast("Pulled 3 commits from origin"),
          menu: [
            { label: "Pull with rebase", run: () => showToast("Pulled with rebase") },
            { label: "Pull with a merge", run: () => showToast("Pulled with a merge") },
          ],
        }),
        toolbarButton({ icon: uploadIcon(), label: "Push", count: 2, countLabel: "2 to push" }),
      ]),
    ]),
    div({ class: "landing-app__body" }, [
      stack({ gap: 3 }, [
        strong({ id: "demo-changes" }, "Changes"),
        list(
          { "aria-labelledby": "demo-changes" },
          CHANGES.map(({ file, change, variant }) => listItem({ trail: badge({ variant }, change) }, code(file)))
        ),
        inputStack({ "aria-label": "Commit message" }, [
          input({ "aria-label": "Subject", value: "Build a wall of bricks" }),
          textarea({ rows: 2, "aria-label": "Description", placeholder: "Description (optional)" }),
        ]),
        button({ variant: "primary", onClick: () => showToast("Committed 2 files") }, "Commit 2 files"),
      ]),
      stack({ gap: 3 }, [
        strong({ id: "demo-history" }, "History"),
        list(
          { "aria-labelledby": "demo-history" },
          COMMITS.map(({ name, text, when, tag }) =>
            listItem({ lead: avatar({ name, size: "small" }), trail: span({ class: "klods-muted" }, when) }, [
              text,
              tag ? [" ", badge({ variant: "accent" }, tag)] : null,
            ])
          )
        ),
      ]),
    ]),
    statusBar([
      statusBarItem({ icon: checkCircleIcon({ size: "small" }), grow: true }, "Pulled 3 commits from origin"),
      statusBarItem({ icon: branchIcon({ size: "small" }) }, "main"),
    ]),
  ]);
}

const DEMO_THEMES = [
  { label: "System", value: "" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "Playful", value: "playful" },
  { label: "Brutalist", value: "brutalist" },
];

const prefersDark = () => matchMedia("(prefers-color-scheme: dark)").matches;

// Themes nest, so the demo can have a theme of its own. "System" follows the
// system's light or dark setting, even when the page has a theme of its own.
function showDemoTheme(theme: string) {
  const frame = document.getElementById("demo");
  if (!frame) return;
  if (theme) frame.setAttribute("data-theme", theme);
  else if (document.documentElement.hasAttribute("data-theme"))
    frame.setAttribute("data-theme", prefersDark() ? "dark" : "light");
  else frame.removeAttribute("data-theme");
}

let demoTheme = "";

/** Shows the demo in the theme its switch starts on. */
export function initDemo(): void {
  showDemoTheme(demoTheme);
}
function chooseDemoTheme(event: Event) {
  demoTheme = (event.target as HTMLInputElement).value;
  showDemoTheme(demoTheme);
}

// And keeps following it when it changes
if (typeof matchMedia === "function") {
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => showDemoTheme(demoTheme));
}

function demo(): KlodsNode {
  return stack({ gap: 4, class: "landing-demo" }, [
    cluster({ class: "landing-demo__bar" }, [
      p({ class: "klods-muted" }, "Made only of klods pieces. Try it in another theme:"),
      segmented({
        name: "demo-theme",
        label: "Theme for the demo",
        options: DEMO_THEMES,
        value: "",
        onChange: chooseDemoTheme,
      }),
    ]),
    div({ id: "demo", class: "landing-demo__frame" }, demoApp()),
  ]);
}

// ── Three ways to build ─────────────────────────────────────────────────

const highlight = (source: string, language: string) =>
  pre(
    code({ class: `hljs language-${language}` }, raw(hljs.highlight(source, { language, ignoreIllegals: true }).value))
  );

const HTML_SOURCE = `<div class="klods-card">
  <h3 class="klods-card__title">Ice Skate Chess</h3>
  <div class="klods-card__body">
    <span class="klods-status klods-status--success">Your turn</span>
  </div>
  <div class="klods-card__footer">
    <button type="button" class="klods-button klods-button--primary">Play</button>
  </div>
</div>`;

const TS_SOURCE = `import { button, card, cardBody, cardFooter, cardTitle, status } from "klods-js";

card([
  cardTitle("Ice Skate Chess"),
  cardBody(status({ variant: "success" }, "Your turn")),
  cardFooter(button({ variant: "primary" }, "Play")),
]).render(document.body);`;

const RUBY_SOURCE = `card([
  card_title("Ice Skate Chess"),
  card_body(status({ variant: "success" }, "Your turn")),
  card_footer(button({ variant: "primary" }, "Play"))
])`;

function threeWays(): KlodsNode {
  return section({ "aria-labelledby": "three-ways", class: "landing-section" }, [
    stack({ gap: 7 }, [
      stack({ gap: 3 }, [
        h2({ id: "three-ways" }, "Three ways to build"),
        lead(
          "Let the builders write the class names for you, in TypeScript or Ruby, or write them yourself in plain HTML."
        ),
      ]),
      div({ class: "landing-three-ways" }, [
        tabs({ class: "landing-three-ways__code" }, [
          tabPanel({ label: "TypeScript" }, highlight(TS_SOURCE, "typescript")),
          tabPanel({ label: "Ruby" }, highlight(RUBY_SOURCE, "ruby")),
          tabPanel({ label: "HTML" }, highlight(HTML_SOURCE, "xml")),
        ]),
        div({ class: "landing-three-ways__result" }, [
          p({ class: "klods-muted" }, "All three make this:"),
          card([
            cardTitle("Ice Skate Chess"),
            cardBody(status({ variant: "success" }, "Your turn")),
            cardFooter(button({ variant: "primary", onClick: () => showToast("Your move!") }, "Play")),
          ]),
        ]),
      ]),
    ]),
  ]);
}

// ── Why klods ───────────────────────────────────────────────────────────

const FEATURES = [
  {
    title: "No build step",
    text: "Add one stylesheet and use the class names. You don't need any JavaScript.",
  },
  {
    title: "Themes from tokens",
    text: "Every color, space, font and size is a CSS custom property. Light and dark follow the system setting.",
  },
  {
    title: "Your CSS wins",
    text: ["klods keeps its styles in cascade layers, so your own CSS wins without ", code("!important"), "."],
  },
  {
    title: "Tested in every theme",
    text: "Every example in the docs is screenshot-tested in four themes and checked for accessibility.",
  },
];

function features(): KlodsNode {
  return section({ "aria-labelledby": "why-klods", class: "landing-section" }, [
    h2({ id: "why-klods", class: "klods-sr-only" }, "Why klods"),
    grid(
      { fit: true, gap: 5, class: "landing-features" },
      FEATURES.map(({ title, text }) => card([cardTitle(title), cardBody(p(text))]))
    ),
  ]);
}

// ── Where it's used ─────────────────────────────────────────────────────

const SITES = [
  {
    name: "druewilding.com",
    url: "https://www.druewilding.com/",
    text: "A blog and portfolio: a custom Jekyll theme on klods, in a new color every day",
  },
  { name: "Graft", url: "https://www.druewilding.com/graft/", text: "A git client for macOS, Windows and Linux" },
  {
    name: "dayglow",
    url: "https://www.druewilding.com/dayglow/",
    text: "A dashboard for a second screen, in the color of the day",
  },
  {
    name: "Learn Toki Pona",
    url: "https://www.druewilding.com/toki-pona/",
    text: "Flashcards for Toki Pona, the language of good, written in sitelen pona",
  },
  {
    name: "Chess Variants",
    url: "https://www.druewilding.com/chess/",
    text: "Alternative versions of chess, playable against an opponent or a bot",
  },
  {
    name: "KnitThis",
    url: "https://www.druewilding.com/knitthis/",
    text: "Knitting and crochet patterns, one step at a time",
  },
  {
    name: "Fancy Gradients",
    url: "https://www.druewilding.com/fancy-gradients/",
    text: "A collection of CSS gradients to copy, or remix in the painter",
  },
  {
    name: "Gradient Painter",
    url: "https://www.druewilding.com/gradient-painter/",
    text: "Tap to drop blobs of color and paint your own CSS gradient",
  },
  {
    name: "Queermoji",
    url: "https://www.druewilding.com/queermoji/",
    text: "Make pride-striped emoji for Discord and Slack",
  },
  {
    name: "Drue's handwriting",
    url: "https://www.druewilding.com/handwriting/",
    text: "Handwriting, made into a font",
  },
  { name: "How Old Am I?", url: "https://www.druewilding.com/howoldami/", text: "Work out your exact age" },
];

function usedIn(): KlodsNode {
  return section({ "aria-labelledby": "used-in", class: "landing-section" }, [
    stack({ gap: 7 }, [
      stack({ gap: 3 }, [
        h2({ id: "used-in" }, "Where klods is used"),
        lead("These sites and apps are built with klods. They look different, but they're made of the same bricks."),
      ]),
      ul(
        { class: "klods-grid klods-grid--fit klods-grid--gap-5 landing-sites", role: "list" },
        SITES.map(({ name, url, text }) =>
          li(card({ class: "landing-site" }, [cardTitle(link({ href: url }, name)), cardBody(p(text))]))
        )
      ),
    ]),
  ]);
}

// ── The page ────────────────────────────────────────────────────────────

function hero(theme: string): KlodsNode {
  return section({ "aria-labelledby": "hero-title", class: "landing-hero" }, [
    stack({ gap: 6, class: "landing-hero__text" }, [
      img({ src: "./klods-icon.svg", alt: "", width: 96, height: 96, class: "landing-hero__bricks" }),
      stack({ gap: 4 }, [
        badge({ variant: "accent", class: "landing-hero__kicker" }, "klods is Danish for brick"),
        h1({ id: "hero-title", class: "landing-hero__title" }, "Build with bricks"),
        lead({ class: "landing-hero__lead" }, "Tiny, themeable pieces that snap together like lego."),
      ]),
      cluster({ class: "landing-hero__actions" }, [
        a({ ...themeLink("./docs/", theme), class: "klods-button klods-button--primary" }, "Read the docs"),
        a({ ...themeLink("./vanilla.html", theme), class: "klods-button" }, "Vanilla HTML demo"),
      ]),
      pre({ class: "landing-hero__install" }, code("npm install klods-css klods-js")),
    ]),
    demo(),
  ]);
}

function openSource(): KlodsNode {
  return section({ "aria-labelledby": "open-source", class: "landing-section" }, [
    stack({ gap: 6 }, [
      stack({ gap: 3 }, [
        h2({ id: "open-source" }, "Free and open source"),
        lead(
          "klods is free to use in anything you make, under the MIT license. It's built in the open on GitHub, and contributions are welcome: bug reports, ideas and pull requests."
        ),
      ]),
      cluster({ gap: 3 }, [
        ghostLink({ href: `${GITHUB}/issues` }, [
          span("Report a bug or suggest an idea"),
          externalLinkIcon({ size: "small" }),
        ]),
        ghostLink({ href: `${GITHUB}/blob/main/ROADMAP.md` }, [
          span("See what's planned"),
          externalLinkIcon({ size: "small" }),
        ]),
        ghostLink({ href: `${GITHUB}/blob/main/LICENSE` }, [span("MIT license"), externalLinkIcon({ size: "small" })]),
      ]),
    ]),
  ]);
}

function nextSteps(theme: string): KlodsNode {
  return section({ "aria-labelledby": "next-steps", class: "landing-section landing-next" }, [
    stack({ gap: 5 }, [
      h2({ id: "next-steps" }, "Start building"),
      p("The docs show every piece, with the HTML, TypeScript and Ruby that made it."),
      cluster({ class: "landing-hero__actions" }, [
        a({ ...themeLink("./docs/", theme), class: "klods-button klods-button--primary" }, "Read the docs"),
        a({ ...themeLink("./vanilla.html", theme), class: "klods-button" }, "Vanilla HTML demo"),
        ghostLink({ href: GITHUB }, [span("GitHub"), externalLinkIcon({ size: "small" })]),
      ]),
    ]),
  ]);
}

/** The landing page, with links that open the other pages in `theme`. */
export function landing(theme = ""): KlodsNode {
  return page({ stickyHeader: true, class: "landing" }, [
    siteHeader({ root: "./", theme }),
    content([hero(theme), features(), threeWays(), usedIn(), openSource(), nextSteps(theme)]),
    siteFooter(),
  ]);
}
