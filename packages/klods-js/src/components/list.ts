import type { KlodsAttrs, KlodsChild } from "../core.js";
import { builder, classNames, el, KlodsNode, mergeClasses, normalizeArgs } from "../core.js";

export type ListProps = {
  flush?: boolean;
};
export const list = builder<ListProps>({
  tag: "ul",
  base: "klods-list",
  modifiers: {
    flush: "klods-list--flush",
  },
});

export type ListItemProps = {
  /** Content for the leading slot (icon, avatar, badge, etc.). */
  lead?: KlodsChild | KlodsChild[];
  /** Content for the trailing slot (badge, action, status, etc.). */
  trail?: KlodsChild | KlodsChild[];
  /** A quieter second line, under the item's own text. */
  note?: KlodsChild | KlodsChild[];
  /** When set, the item renders as a full-row link. */
  href?: string;
};
export function listItem(): KlodsNode;
export function listItem(children: KlodsChild | KlodsChild[]): KlodsNode;
export function listItem(props: (ListItemProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function listItem(
  a?: (ListItemProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<ListItemProps & KlodsAttrs>(a, b);
  const { lead, trail, note, href, class: extraClass, ...rest } = props ?? {};
  const liCls =
    classNames([
      "klods-list__item",
      href !== undefined ? "klods-list__item--link" : "",
      classNames(extraClass as KlodsAttrs["class"]),
    ]) || undefined;

  const hasSlots = lead !== undefined || trail !== undefined || note !== undefined;
  const buildSlots = (): KlodsChild[] => {
    const parts: KlodsChild[] = [];
    if (lead !== undefined) parts.push(el("span", { class: "klods-list__lead" }, lead as KlodsChild));
    const second = note !== undefined ? el("span", { class: "klods-list__note" }, note) : undefined;
    parts.push(el("span", { class: "klods-list__content" }, [children, second]));
    if (trail !== undefined) parts.push(el("span", { class: "klods-list__trail" }, trail as KlodsChild));
    return parts;
  };

  if (href !== undefined) {
    const linkContent = hasSlots ? buildSlots() : (children ?? []);
    return el("li", { class: liCls }, [el("a", { href, class: "klods-list__link", ...rest }, linkContent)]);
  }
  if (hasSlots) return el("li", { ...rest, class: liCls }, buildSlots());
  return el("li", { ...rest, class: liCls }, children ?? []);
}

export type StepsProps = {
  flush?: boolean;
};

/** A numbered list of steps, for checklists, tutorials and setting things up. Fill it with `step()`s. */
export const steps = builder<StepsProps>({
  tag: "ol",
  base: "klods-list klods-list--steps",
  modifiers: {
    flush: "klods-list--flush",
  },
});

export type StepProps = {
  /** Ticks the step off, and mutes its text. */
  done?: boolean;
  /** Marks the step you're on, with `aria-current="step"`. A step can be done and current. */
  current?: boolean;
  /** Makes the step a link. */
  href?: string;
  /** What screen readers say after a done step (default: "done"). */
  doneLabel?: string;
};

/**
 * One step in `steps()`. With an `href` it's a link, and with an `onClick`
 * it's a button, say to jump to that step. Screen readers hear "done" after a
 * done step, as the tick is only seen.
 */
export function step(): KlodsNode;
export function step(children: KlodsChild | KlodsChild[]): KlodsNode;
export function step(props: (StepProps & KlodsAttrs) | null, children?: KlodsChild | KlodsChild[]): KlodsNode;
export function step(
  a?: (StepProps & KlodsAttrs) | KlodsChild | KlodsChild[] | null,
  b?: KlodsChild | KlodsChild[]
): KlodsNode {
  const [props, children] = normalizeArgs<StepProps & KlodsAttrs>(a, b);
  const { done, current, href, doneLabel = "done", class: extraClass, ...rest } = props;
  const action = href !== undefined || rest.onClick !== undefined;
  const liClass = mergeClasses(
    "klods-list__item",
    action ? "klods-list__item--link" : undefined,
    done ? "klods-list__item--done" : undefined,
    current ? "klods-list__item--current" : undefined,
    extraClass as KlodsAttrs["class"]
  );
  const content: KlodsChild[] = [
    el("span", { class: "klods-list__content" }, children),
    done ? el("span", { class: "klods-sr-only" }, ` (${doneLabel})`) : undefined,
  ];
  const ariaCurrent = current ? "step" : undefined;

  if (href !== undefined) {
    return el("li", { class: liClass }, [
      el("a", { href, class: "klods-list__link", "aria-current": ariaCurrent, ...rest }, content),
    ]);
  }
  if (action) {
    return el("li", { class: liClass }, [
      el("button", { type: "button", class: "klods-list__link", "aria-current": ariaCurrent, ...rest }, content),
    ]);
  }
  return el("li", { "aria-current": ariaCurrent, ...rest, class: liClass }, content);
}
