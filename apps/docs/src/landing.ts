// The landing page at /klods/: what klods is, a live demo, examples, charts,
// and where it's used, with links on to the docs and the vanilla HTML demo.
import type { KlodsNode } from "klods-js";
import {
  a,
  badge,
  button,
  card,
  cardBody,
  cardFooter,
  cardTitle,
  cluster,
  code,
  content,
  div,
  externalLinkIcon,
  grid,
  h1,
  h2,
  img,
  lead,
  li,
  link,
  p,
  page,
  pre,
  raw,
  section,
  showToast,
  span,
  stack,
  status,
  tabPanel,
  tabs,
  ul,
} from "klods-js";

import hljs from "./hljs";
import { codeHtml, DEMO_SOURCE, startBuilding } from "./landing-build.js";
import { demoApp } from "./landing-demo/demo-app.js";
import { charts, examples } from "./landing-examples.js";
import { ghostLink, GITHUB, siteFooter, siteHeader, themeLink } from "./site-header.js";

// ── The demo ────────────────────────────────────────────────────────────

// The code for the demo, which puts itself together in it, a piece at a time
function demoCode(): KlodsNode {
  return pre(
    { class: "landing-code", role: "region", tabindex: 0, "aria-label": "The code for the demo" },
    code({ class: "hljs language-typescript" }, raw(codeHtml(DEMO_SOURCE)))
  );
}

/** Starts the demo putting itself together. */
export function initDemo(): void {
  startBuilding();
}

function demo(): KlodsNode {
  return stack({ gap: 4, class: "landing-demo" }, [
    cluster({ class: "landing-demo__bar" }, [
      p({ class: "klods-muted" }, "Made only of klods pieces, and put together by its code."),
      button({ size: "small", class: "landing-demo__pause" }, "Pause"),
    ]),
    div({ class: "landing-demo__stage" }, [div({ id: "demo", class: "landing-demo__frame" }, demoApp()), demoCode()]),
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
    name: "Tuppence",
    url: "https://tuppence.druewilding.com/",
    text: "A money tracker for your phone and computer, made with Rails and klods-ruby",
  },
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
    name: "Byskilt",
    url: "https://www.druewilding.com/byskilt/",
    text: "The sign that welcomes you to Danish towns, with a whole 3D town hidden behind it",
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

// Real screenshots, in public/screenshots. `theme` is the picture's own, for
// its edge. Graft is an app, so it has the top of its window too. dayglow,
// Graft and Tuppence only have made-up people, plans and money in them: Graft's
// and Tuppence's pictures are from their own sites, and dayglow's has the same
// made-up data as its README.
const SHOTS = [
  {
    name: "druewilding",
    url: "https://www.druewilding.com/",
    alt: "druewilding.com, with big black letters on a mint green gradient, and a blog post about building a planetarium",
    theme: "light",
    height: 910,
  },
  {
    name: "dayglow",
    url: "https://www.druewilding.com/dayglow/",
    alt: "dayglow, in black and glowing pink, with a clock, the weather, a calendar, pull requests and a countdown to New Year",
    theme: "dark",
    height: 937,
  },
  {
    name: "graft",
    url: "https://www.druewilding.com/graft/",
    bar: "Graft",
    alt: "Graft, as an app in dark green, with a repository's branches drawn beside its commits",
    theme: "dark",
    height: 941,
  },
  {
    name: "fancy-gradients",
    url: "https://www.druewilding.com/fancy-gradients/",
    alt: "Fancy Gradients, in white and purple, with a gradient that glows from pale yellow to pink",
    theme: "light",
    height: 910,
  },
  {
    name: "tuppence",
    url: "https://tuppence.druewilding.com/",
    alt: "Tuppence on a phone, in cream and green, with a smiling coin saying hello, and small line charts beside the accounts",
    theme: "light",
    phone: true,
    width: 720,
    height: 1480,
  },
  {
    name: "knitthis",
    url: "https://www.druewilding.com/knitthis/",
    alt: "KnitThis on a phone, at step 7 of a crochet octopus, with a photo of where its eyes go",
    theme: "light",
    phone: true,
    width: 720,
    height: 1480,
  },
];

function shots(): KlodsNode {
  return div(
    { class: "landing-shots" },
    SHOTS.map(({ name, url, bar, alt, theme, phone, width = 1400, height }) =>
      a(
        {
          href: url,
          "data-theme": theme,
          class: `landing-shot landing-shot--${name}${phone ? " landing-shot--phone" : ""}`,
        },
        [
          bar ? span({ class: "landing-shot__bar", "aria-hidden": "true" }, span(bar)) : undefined,
          img({ src: `./screenshots/${name}.webp`, alt, width, height, loading: "lazy" }),
        ]
      )
    )
  );
}

function usedIn(): KlodsNode {
  return section({ "aria-labelledby": "used-in", class: "landing-section" }, [
    stack({ gap: 7 }, [
      stack({ gap: 3 }, [
        h2({ id: "used-in" }, "Where klods is used"),
        lead("These sites and apps are built with klods. They look different, but they're made of the same bricks."),
      ]),
      shots(),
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
    content([
      hero(theme),
      features(),
      examples(),
      charts(theme),
      usedIn(),
      threeWays(),
      openSource(),
      nextSteps(theme),
    ]),
    siteFooter(),
  ]);
}
