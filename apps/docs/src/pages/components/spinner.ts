import type { KlodsNode } from "klods-js";
import { button, cluster, p, spinner } from "klods-js";

import { example } from "../../example.js";

export const label = "Spinner";
export const anchor = "spinner";

export const examples: KlodsNode[] = [
  example({
    title: "Spinner",
    description:
      "A ring that turns while something is happening. It's hidden from screen readers, so put text beside it that says what's happening. With reduced motion it turns slowly instead.",
    render: () => p([spinner(), " Loading the files…"]),
  }),
  example({
    title: "Spinner — color and size",
    description: "It takes the color and size of the text around it.",
    render: () =>
      cluster({ gap: 5, align: "center" }, [
        p({ style: "font-size: var(--klods-font-size-xl)" }, [spinner(), " Fetching"]),
        p({ class: "klods-muted" }, [spinner(), " Checking for updates…"]),
      ]),
  }),
  example({
    title: "Spinner — in a button",
    render: () => button({ variant: "primary", disabled: true }, [spinner(), "Saving…"]),
  }),
  example({
    title: "Spinner — on its own",
    description: "Without text beside it, give it a `label`, so screen readers can say what's happening.",
    render: () => spinner({ label: "Loading" }),
  }),
];
