// Descriptions write code between backticks, as Markdown does:
// "Pass `duration: 0` to keep it". This turns each `…` into a <code>, so
// readers see code, not backticks.

import type { KlodsChild } from "klods-js";
import { el } from "klods-js";

export function inlineCode(text: string): KlodsChild[] {
  // Splitting on `…` puts the code at every odd index
  return text
    .split(/`([^`]*)`/)
    .map((part, i) => (i % 2 ? el("code", part) : part))
    .filter((part) => part !== "");
}
