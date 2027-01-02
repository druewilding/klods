// The landing page's examples: a few little apps, each in a theme of its own,
// and a yarn shop's dashboard made of klods' charts.
import type { KlodsChild, KlodsNode } from "klods-js";
import {
  a,
  avatar,
  badge,
  barList,
  button,
  card,
  cardBody,
  cardTitle,
  chartList,
  chat,
  chatBubble,
  cluster,
  columnChart,
  div,
  donut,
  field,
  h2,
  h3,
  lead,
  lineChart,
  list,
  listItem,
  option,
  p,
  progress,
  section,
  segmented,
  select,
  showToast,
  sparkline,
  stack,
  stat,
  status,
  switchInput,
  typingDots,
} from "klods-js";

import { themeLink } from "./site-header.js";

// ── Little apps, each in a theme ────────────────────────────────────────

const app = (theme: string, title: string, children: KlodsNode[]) =>
  div({ "data-theme": theme, class: "landing-app" }, [
    cluster({ class: "landing-app__title" }, [h3(title), badge(theme)]),
    ...children,
  ]);

const chatApp = () =>
  app("playful", "Family chat", [
    chat([
      chatBubble({ name: "Ari", avatar: avatar({ emoji: "🦊", color: 2 }), color: 2 }, "Has anyone fed the cat?"),
      chatBubble({ you: true }, "Yes, at six o'clock!"),
      chatBubble({ name: "Miso", avatar: avatar({ emoji: "🐈", color: 4 }), color: 4 }, "Nobody has fed the cat."),
      chatBubble({ name: "Ari", nameHidden: true, avatar: avatar({ emoji: "🦊", color: 2 }), color: 2 }, typingDots()),
    ]),
  ]);

const settingsApp = () =>
  app("dark", "Reading lamp", [
    stack({ gap: 5 }, [
      status({ variant: "success" }, "Connected"),
      segmented({ name: "landing-lamp", label: "Light", options: ["Warm", "Daylight", "Candle"], value: "Warm" }),
      switchInput({ label: "Turn on at sunset", note: "Today at 15:49", checked: true }),
      switchInput({ label: "Fade out at bedtime", note: "Over half an hour" }),
      button({ variant: "primary", onClick: () => showToast("Good night!") }, "Turn off the lamp"),
    ]),
  ]);

const projectsApp = () =>
  app("light", "On the needles", [
    list([
      listItem(
        { lead: avatar({ emoji: "🧣", color: 1 }), trail: "80%" },
        stack({ gap: 2 }, ["Very long scarf", progress({ label: "Very long scarf", value: 0.8 })])
      ),
      listItem(
        { lead: avatar({ emoji: "🧦", color: 3 }), trail: "50%" },
        stack({ gap: 2 }, ["One sock of two", progress({ label: "One sock of two", value: 0.5 })])
      ),
      listItem(
        { lead: avatar({ emoji: "🐙", color: 5 }), trail: "25%" },
        stack({ gap: 2 }, ["Octopus, two arms", progress({ label: "Octopus, two arms", value: 0.25 })])
      ),
    ]),
    button({ onClick: () => showToast("Of course you can have another one.") }, "Start something new"),
  ]);

const ticketsApp = () =>
  app("brutalist", "The Loud Bricks", [
    stack({ gap: 5 }, [
      cluster([badge({ variant: "accent" }, "Live"), badge({ variant: "warning" }, "Last few tickets")]),
      stat({ label: "Friday, doors at 19:00" }, "€18"),
      field({ label: "Where to stand" }, (id) =>
        select({ id }, [option("At the front"), option("In the middle"), option("Near the snacks")])
      ),
      button({ variant: "primary", onClick: () => showToast("See you on Friday!") }, "Get a ticket"),
    ]),
  ]);

export function examples(): KlodsNode {
  return section({ "aria-labelledby": "examples", class: "landing-section" }, [
    stack({ gap: 7 }, [
      stack({ gap: 3 }, [
        h2({ id: "examples" }, "Same bricks, different style"),
        lead("Four little apps in four themes. Each is made only of klods pieces, and a theme is one attribute."),
      ]),
      div({ class: "landing-apps" }, [chatApp(), settingsApp(), projectsApp(), ticketsApp()]),
    ]),
  ]);
}

// ── Charts ──────────────────────────────────────────────────────────────

const chartCard = (size: string, title: string, children: KlodsChild[]) =>
  card({ class: `landing-chart landing-chart--${size}` }, [cardTitle(title), cardBody(children)]);

const trend = (label: string, amount: string, values: number[], color: 1 | 2 | 3) =>
  card({ class: "landing-chart landing-chart--third" }, [
    cluster({ class: "landing-chart__trend" }, [stat({ label }, amount), sparkline({ values, color })]),
  ]);

const SOLD = [
  { label: "Merino", value: 2140, amount: "€2,140" },
  { label: "Cotton", value: 1310, amount: "€1,310" },
  { label: "Needles", value: 870, amount: "€870" },
  { label: "Patterns", value: 500, amount: "€500" },
];

export function charts(theme: string): KlodsNode {
  return section({ "aria-labelledby": "chart-examples", class: "landing-section" }, [
    stack({ gap: 7 }, [
      stack({ gap: 3 }, [
        h2({ id: "chart-examples" }, "Charts are bricks too"),
        lead(
          "Here's a yarn shop's dashboard. There's no chart library: klods draws every chart itself, in the theme's colors. Point at one to see its numbers."
        ),
      ]),
      div({ class: "landing-charts" }, [
        trend("Sales in June", "€4,820", [4, 9, 7, 13, 11, 16, 21], 1),
        trend("Orders", "126", [12, 8, 11, 6, 14, 12, 20], 2),
        trend("Visitors", "2,140", [10, 22, 15, 27, 19, 33, 41], 3),
        chartCard("wide", "Sales so far, compared with May", [
          lineChart({
            label: "Sales in June so far, compared with May",
            steps: true,
            format: (n) => `€${n.toLocaleString("en-US")}`,
            series: [{ label: "June" }, { label: "May", color: "rest", dashed: true }],
            items: [
              { label: "Day 1", value: [180, 210] },
              { label: "Day 4", value: [760, 690] },
              { label: "Day 7", value: [1430, 1260] },
              { label: "Day 10", value: [2210, 1880] },
              { label: "Day 13", value: [2960, 2540] },
              { label: "Day 16", value: [3900, 3170] },
              { label: "Day 19", value: [4820, 3820] },
              { label: "Day 22", value: [null, 4410] },
              { label: "Day 25", value: [null, 4930] },
              { label: "Day 28", value: [null, 5420] },
              { label: "Day 31", value: [null, 6000] },
            ],
          }),
        ]),
        chartCard("third", "What people bought", [
          stack({ gap: 4 }, [
            donut({ items: SOLD }, stat({ label: "Sold" }, "€4,820")),
            chartList({ "aria-label": "What people bought", items: SOLD }),
          ]),
        ]),
        chartCard("half", "Orders each day", [
          columnChart({
            label: "Orders each day, this week and last week",
            series: [{ label: "This week" }, { label: "Last week", color: "rest" }],
            items: [
              { label: "Mon", value: [5, 6] },
              { label: "Tue", value: [7, 5] },
              { label: "Wed", value: [4, 6] },
              { label: "Thu", value: [9, 7] },
              { label: "Fri", value: [8, 9] },
              { label: "Sat", value: [12, 8] },
            ],
          }),
        ]),
        chartCard("half", "Left on the shelves", [
          barList({
            "aria-label": "Left on the shelves",
            items: [
              { label: "Merino", value: 38, amount: "38 balls", note: "Order more at 20", mark: 20 },
              {
                label: "Cotton",
                value: 12,
                amount: "12 balls",
                note: "Order more at 20: time to order!",
                mark: 20,
                color: "danger",
              },
              { label: "Mohair", value: 27, amount: "27 balls", note: "Order more at 10", mark: 10 },
            ],
          }),
        ]),
      ]),
      p({ class: "landing-more" }, [
        a({ ...themeLink("./docs/#bars", theme), class: "klods-button" }, "See every chart"),
      ]),
    ]),
  ]);
}
