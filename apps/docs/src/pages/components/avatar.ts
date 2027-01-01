import type { KlodsNode } from "klods-js";
import { avatar, cluster, list, listItem } from "klods-js";

import { example } from "../../example.js";

export const label = "Avatar";
export const anchor = "avatar";

export const examples: KlodsNode[] = [
  example({
    title: "Avatar",
    description: "Without a `src`, the avatar displays initials derived from `name`.",
    render: () =>
      cluster({ gap: 3, align: "center" }, [
        avatar({ size: "small", name: "Ari Smith" }),
        avatar({ name: "Ari Smith" }),
        avatar({ size: "large", name: "Ari Smith" }),
      ]),
  }),

  example({
    title: "Avatar — with image",
    render: () =>
      cluster({ gap: 3, align: "center" }, [
        avatar({ size: "small", src: "https://i.pravatar.cc/96?img=53", name: "Ari Smith" }),
        avatar({ src: "https://i.pravatar.cc/96?img=53", name: "Ari Smith" }),
        avatar({ size: "large", src: "https://i.pravatar.cc/96?img=53", name: "Ari Smith" }),
      ]),
  }),

  example({
    title: "Avatar — icon fallback",
    description: "Omit both `src` and `name` to show a generic user icon.",
    render: () =>
      cluster({ gap: 3, align: "center" }, [avatar({ size: "small" }), avatar(), avatar({ size: "large" })]),
  }),

  example({
    title: "Avatar — with emoji",
    description:
      "For things rather than people. Screen readers skip the emoji, as the words beside it say what it is. If there aren't any, add a `name`.",
    render: () =>
      cluster({ gap: 3, align: "center" }, [
        avatar({ size: "small", emoji: "🌱" }),
        avatar({ emoji: "🌱" }),
        avatar({ size: "large", emoji: "🌱", name: "Garden" }),
      ]),
  }),

  example({
    title: "Avatar — colors",
    description:
      "`color` is one of the chart colors, mixed into the background to make it soft. Give something the same color here as in a chart, and they match.",
    render: () =>
      list([
        listItem({ lead: avatar({ emoji: "🛒", color: 1 }), trail: "12 items" }, "Groceries"),
        listItem({ lead: avatar({ emoji: "🪴", color: 2 }), trail: "3 items" }, "Garden"),
        listItem({ lead: avatar({ emoji: "🧶", color: 4 }), trail: "7 items" }, "Yarn"),
        listItem({ lead: avatar({ name: "Ari Smith", color: 6 }), trail: "2 items" }, "For Ari"),
      ]),
  }),
];
