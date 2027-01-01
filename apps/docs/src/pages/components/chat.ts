import type { KlodsNode } from "klods-js";
import {
  avatar,
  barList,
  button,
  chat,
  chatBubble,
  chatNote,
  cluster,
  columnChart,
  link,
  p,
  strong,
  typingDots,
} from "klods-js";

import { example } from "../../example.js";

export const label = "Chat";
export const anchor = "chat";

export const examples: KlodsNode[] = [
  example({
    title: "Chat",
    description:
      "A conversation, in order. What you say goes on the other side with `you`, and bubbles sit closer together while the same side is talking. `nameHidden` leaves a name to screen readers, for when it's plain to see who's who.",
    render: () =>
      chat([
        chatBubble({ you: true }, "Are you still knitting that scarf?"),
        chatBubble({ name: "Ari", nameHidden: true }, "Yes! Nearly done."),
        chatBubble({ name: "Ari", nameHidden: true }, "It's 11 meters long."),
        chatBubble({ you: true }, "Who is it for?"),
        chatBubble({ name: "Ari", nameHidden: true }, "At this point, a giraffe."),
      ]),
  }),

  example({
    title: "Chat — a few friends",
    description:
      "Use `name`, `avatar` and `color` to tell people apart, and `footer` for a quieter line under a bubble. `chatNote` is for what happens in between, like a new day.",
    render: () =>
      chat([
        chatNote("Monday"),
        chatBubble(
          { name: "Bee", avatar: avatar({ emoji: "🐝", color: 5 }), color: 5 },
          "Picnic by the pond! Who's in?"
        ),
        chatBubble(
          { name: "Snail", avatar: avatar({ emoji: "🐌", color: 4 }), color: 4, footer: "9:02" },
          "Me! Setting off now."
        ),
        chatBubble(
          { you: true, avatar: avatar({ emoji: "🦊", color: 7 }), footer: "9:03 · Read" },
          "I'll bring the lemonade 🍋"
        ),
        chatNote("Thursday"),
        chatBubble(
          { name: "Snail", avatar: avatar({ emoji: "🐌", color: 4 }), color: 4, footer: "16:47" },
          "Just passed the garden gate. Save me a strawberry!"
        ),
      ]),
  }),

  example({
    title: "Chat — still typing",
    description:
      "Put `typingDots` in a bubble while you wait for an answer. Screen readers say “Typing…”, or a `label` of your own, and the dots keep still for people who prefer less motion.",
    render: () =>
      chat([
        chatBubble({ name: "Work laptop", avatar: avatar({ emoji: "💻" }) }, "jjjjjjjjjjjkl;;;;;;;;"),
        chatBubble({ you: true }, "Miso, are you on the keyboard again?"),
        chatBubble({ name: "Work laptop", avatar: avatar({ emoji: "🐈" }) }, typingDots()),
      ]),
  }),

  example({
    title: "Chat — with a chart",
    description:
      "For an AI assistant that answers with more than words. A chart takes all the room a bubble can have, and pointing at a column still says how much it is.",
    render: () =>
      chat([
        chatBubble({ you: true }, "How much tea did I drink last week?"),
        chatBubble({ name: "Tea bot", avatar: avatar({ emoji: "🤖", color: 6 }) }, [
          p(["You had ", strong("27 cups"), ". Most days it was 3 or 4, but Thursday got a little out of hand."]),
          columnChart({
            label: "Cups of tea each day",
            items: [
              { label: "Mon", value: 3, amount: "3 cups" },
              { label: "Tue", value: 4, amount: "4 cups" },
              { label: "Wed", value: 3, amount: "3 cups" },
              { label: "Thu", value: 9, amount: "9 cups", color: 7 },
              { label: "Fri", value: 4, amount: "4 cups" },
              { label: "Sat", value: 2, amount: "2 cups" },
              { label: "Sun", value: 2, amount: "2 cups" },
            ],
          }),
        ]),
        chatBubble({ you: true }, "What happened on Thursday?"),
        chatBubble(
          { name: "Tea bot", nameHidden: true, avatar: avatar({ emoji: "🤖", color: 6 }) },
          "Your calendar says “Quick chat about the printer”. It lasted six hours."
        ),
      ]),
  }),

  example({
    title: "Chat — with other pieces in it",
    description:
      'A bubble can hold any other klods pieces, like links, buttons or a chart. For a few messages in a row, give only the last one the `avatar`, and the others line up with it. In a chat that changes while people are reading, put it in an element with `role="log"`, so screen readers say what\'s new.',
    render: () =>
      chat([
        chatBubble({ you: true, avatar: avatar({ emoji: "😇", color: 5 }) }, "Who ate all the cookies?"),
        chatBubble({ name: "Cookie jar", avatar: avatar({ emoji: "🍪", color: 7 }) }, [
          p("I've counted the crumbs. It isn't looking good for you."),
          barList({
            "aria-label": "Cookies eaten",
            items: [
              { label: "You", value: 9, amount: "9" },
              { label: "Ari", value: 2, amount: "2" },
              { label: "The dog", value: 1, amount: "1" },
            ],
          }),
          cluster({ gap: 2 }, [
            button({ variant: "primary", size: "small" }, "Bake more"),
            button({ variant: "ghost", size: "small" }, "Blame the dog"),
          ]),
        ]),
        chatBubble({ you: true }, ["Bake more. I have ", link({ href: "#" }, "a recipe"), "!"]),
        chatBubble({ you: true, avatar: avatar({ emoji: "😇", color: 5 }) }, "And I still blame the dog."),
      ]),
  }),
];
