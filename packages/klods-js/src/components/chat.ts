import type { KlodsAttrs, KlodsChild } from "../core.js";
import { el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";
import type { ChartColor } from "./chart-color.js";
import { chartColor } from "./chart-color.js";

export type ChatBubbleProps = {
  /** Something you said: on the other side, in the accent color. */
  you?: boolean;
  /**
   * Who said it, above the bubble. With `you`, only screen readers get it, and
   * it's "You" unless you give another word for it.
   */
  name?: string;
  /** Leave the name to screen readers, for when it's plain to see who's talking. On to start with for `you`. */
  nameHidden?: boolean;
  /** A picture of who said it, beside the bubble. With a `name`, screen readers skip it. */
  avatar?: KlodsChild;
  /** A quieter line under the bubble, such as when it was sent. */
  footer?: KlodsChild | KlodsChild[];
  /** A soft background in one of the chart colors, to tell a few people apart. */
  color?: ChartColor;
};

export type TypingDotsProps = {
  /** What screen readers say. */
  label?: string;
};

const withClass = (base: string, { class: extraClass, ...rest }: KlodsAttrs): KlodsAttrs => ({
  ...rest,
  class: mergeClasses(base, extraClass as KlodsAttrs["class"]),
});

/**
 * A conversation: a list of `chatBubble`s, with a `chatNote` between them
 * where something else happens.
 *
 * @example
 * chat([
 *   chatBubble({ you: true }, "Is there any cake left?"),
 *   chatBubble({ name: "Ari" }, "Define cake."),
 * ])
 */
export function chat(): KlodsNode;
export function chat(children: KlodsChild | KlodsChild[]): KlodsNode;
export function chat(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function chat(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [props, children] = normalizeArgs<KlodsAttrs>(a, b);
  // Safari doesn't treat a list without bullets as a list, unless it's told to
  return el("ol", { role: "list", ...withClass("klods-chat", props) }, children);
}

/** Something said in a `chat`. Any other klods pieces can go in it too. */
export function chatBubble(): KlodsNode;
export function chatBubble(children: KlodsChild | KlodsChild[]): KlodsNode;
export function chatBubble(
  props: (ChatBubbleProps & KlodsAttrs) | null,
  children?: KlodsChild | KlodsChild[]
): KlodsNode;
export function chatBubble(
  a?: (ChatBubbleProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<ChatBubbleProps & KlodsAttrs>(a, b);
  const {
    you = false,
    name = you ? "You" : undefined,
    nameHidden = you,
    avatar,
    footer,
    color,
    class: extraClass,
    ...rest
  } = props;

  return el(
    "li",
    {
      ...rest,
      class: mergeClasses(
        "klods-chat__line",
        you ? "klods-chat__line--you" : undefined,
        color !== undefined ? "klods-chat__line--tinted" : undefined,
        chartColor(color),
        extraClass as KlodsAttrs["class"]
      ),
    },
    [
      name ? el("div", { class: nameHidden ? "klods-sr-only" : "klods-chat__name" }, name) : undefined,
      avatar ? el("div", { class: "klods-chat__avatar", "aria-hidden": name ? "true" : undefined }, avatar) : undefined,
      el("div", { class: "klods-chat__bubble" }, children),
      footer ? el("div", { class: "klods-chat__footer" }, footer) : undefined,
    ]
  );
}

/** A quiet line in the middle of a `chat`, such as a date, or someone joining. */
export function chatNote(): KlodsNode;
export function chatNote(children: KlodsChild | KlodsChild[]): KlodsNode;
export function chatNote(props: KlodsAttrs | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function chatNote(a?: KlodsAttrs | KlodsChild | KlodsChild[] | null, b?: KlodsChild | KlodsChild[]): KlodsNode {
  const [props, children] = normalizeArgs<KlodsAttrs>(a, b);
  return el("li", withClass("klods-chat__note", props), children);
}

/** Three dots, for a `chatBubble` from someone who's still typing. They keep still for people who prefer less motion. */
export function typingDots(props?: (TypingDotsProps & KlodsAttrs) | null): KlodsNode {
  const { label = "Typing…", ...rest } = props ?? {};
  return el("span", withClass("klods-typing-dots", rest), [
    el("span", { class: "klods-sr-only" }, label),
    ...[1, 2, 3].map(() => el("span", { class: "klods-typing-dots__dot", "aria-hidden": "true" })),
  ]);
}
