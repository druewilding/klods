import type { KlodsNode } from "klods-js";
import { cluster, code, codeBlock, copyButton, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Copy button";
export const anchor = "copy-button";

export const examples: KlodsNode[] = [
  example({
    title: "Copy button",
    description: "Copies some `text`, and says so for a moment. Screen readers hear it too.",
    render: () =>
      cluster({ gap: 3 }, [
        copyButton({ text: "npm i klods-js" }, "Copy command"),
        copyButton({ text: "https://www.druewilding.com/klods/", variant: "primary" }, "Copy link"),
      ]),
  }),

  example({
    title: "Copy button — from the page",
    description:
      "`from` is the `id` of something on the page, such as a code block or a field. If copying isn't allowed, its text is selected instead, ready to copy by hand.",
    render: () =>
      stack({ gap: 2 }, [
        codeBlock({ id: "knitting-code" }, "cast on 24\nknit 2, purl 2\nrepeat until it's a scarf"),
        cluster(copyButton({ from: "knitting-code", size: "small" }, "Copy pattern")),
      ]),
  }),

  example({
    title: "Copy button — only an icon",
    description: "For beside the text itself. Give it an `aria-label` that says what it copies.",
    render: () =>
      cluster({ gap: 2, align: "center" }, [
        code("npm i klods-css"),
        copyButton({
          text: "npm i klods-css",
          iconOnly: true,
          size: "small",
          variant: "ghost",
          "aria-label": "Copy command",
        }),
      ]),
  }),
];
