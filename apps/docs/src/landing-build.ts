// The landing page's demo puts itself together over and over. Its code
// (landing-demo/demo-app.ts) appears a piece every 1.25 seconds, each whole,
// with its closing brackets. Each version of the code is run to build the
// demo, so what you see is what that code makes. Once it's all there, the
// code gives the demo each theme in turn, and then it starts again.
//
// It waits while it's out of view, and while the pointer or focus is in the
// demo, so it never changes under someone using it. Pause stops it and shows
// the finished demo, and with reduced motion it starts that way.
import * as klods from "klods-js";

import hljs from "./hljs";
import demoFile from "./landing-demo/demo-app.ts?raw";

/** The demo's code, as the page shows it: the file's outermost div, without its indent. */
export const DEMO_SOURCE = demoFile
  .slice(demoFile.indexOf("\n  div([") + 1)
  .trimEnd()
  .replace(/^ {2}/gm, "");

/** The themes the code gives the demo once it's built. */
export const DEMO_THEMES = ["light", "dark", "playful", "brutalist"];

const STEP_MS = 1250;
const THEME_MS = 2200;

/** For each bracket that opens in `source`, where it closes, skipping strings. */
function closers(source: string): { closer: Map<number, number>; inside: (at: number) => string } {
  const closer = new Map<number, number>();
  const openAt: string[] = [];
  const open: number[] = [];
  for (let i = 0; i < source.length; i++) {
    const char = source[i] ?? "";
    openAt[i] = source[open.at(-1) ?? -1] ?? "";
    if (char === '"' || char === "'" || char === "`") {
      const end = source.indexOf(char, i + 1);
      if (end < 0) break;
      for (let j = i + 1; j <= end; j++) openAt[j] = openAt[i] ?? "";
      i = end;
    } else if ("([{".includes(char)) open.push(i);
    else if (")]}".includes(char)) closer.set(open.pop() ?? -1, i);
  }
  return { closer, inside: (at) => openAt[at] ?? "" };
}

/**
 * The function's pieces, in order: each call that starts a line, is an item
 * in an array and ends its line, so taking it out leaves working code.
 */
export function findPieces(body: string): { start: number; end: number }[] {
  const { closer, inside } = closers(body);
  const pieces = [];
  for (const match of body.matchAll(/^( *)([A-Za-z_$][\w$]*)\(/gm)) {
    const [, indent = "", call = ""] = match;
    const start = match.index;
    if (inside(start + indent.length) !== "[") continue;
    let end = (closer.get(start + indent.length + call.length) ?? -1) + 1;
    if (body[end] === ",") end++;
    if (end > 0 && body[end] === "\n") pieces.push({ start, end: end + 1 });
  }
  return pieces;
}

const PIECES = findPieces(DEMO_SOURCE);

/** How many pieces the demo is put together from. */
export const STEPS = PIECES.length;

/** The code with its first `shown` pieces, and in `theme`, once it has one. */
export function demoSource(shown: number, theme = ""): string {
  let code = "";
  let from = 0;
  for (const piece of PIECES.slice(shown)) {
    if (piece.start < from) continue;
    code += DEMO_SOURCE.slice(from, piece.start);
    from = piece.end;
  }
  code = (code + DEMO_SOURCE.slice(from)).replace(/\[\n\s*\]/g, "[]");
  // The demo is its outermost div
  return theme ? code.replace(/^div\(\[/, `div({ "data-theme": "${theme}" }, [`) : code;
}

// The klods builders the demo's file imports, for running its code
const NAMES = (/import \{([^}]*)\} from "klods-js"/.exec(demoFile)?.[1] ?? "")
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);

/** Runs a version of the demo's code, for the demo it makes. */
export function runDemo(source: string): klods.KlodsNode {
  const builders = klods as unknown as Record<string, unknown>;
  const make = new Function(...NAMES, `return ${source.replace(/;$/, "")};`) as (...args: unknown[]) => klods.KlodsNode;
  return make(...NAMES.map((name) => builders[name]));
}

/** The lines of `source`, highlighted, with the ones numbered in `fresh` marked. */
export function codeHtml(source: string, fresh = new Set<number>()): string {
  return source
    .split("\n")
    .map((line, i) => {
      const html = hljs.highlight(line, { language: "typescript", ignoreIllegals: true }).value;
      return fresh.has(i) ? `<span class="landing-code__fresh">${html}</span>` : html;
    })
    .join("\n");
}

/** Which lines of `after` weren't in `before`. */
export function freshLines(before: string, after: string): Set<number> {
  const was = before.split("\n");
  const lines = after.split("\n");
  let top = 0;
  while (top < lines.length && lines[top] === was[top]) top++;
  let bottom = 0;
  while (
    bottom < lines.length - top &&
    bottom < was.length - top &&
    lines[lines.length - 1 - bottom] === was[was.length - 1 - bottom]
  )
    bottom++;
  return new Set(Array.from({ length: lines.length - bottom - top }, (_, i) => top + i));
}

/** The first element in `after` that `before` doesn't have, if there is one. */
function freshElement(before: Element, after: Element): Element | null {
  const old = [...before.children];
  const now = [...after.children];
  if (old.length !== now.length)
    return now.find((child, i) => child.tagName !== old[i]?.tagName || child.className !== old[i]?.className) ?? null;
  for (const [i, child] of now.entries()) {
    const was = old[i];
    const found = was && freshElement(was, child);
    if (found) return found;
  }
  return null;
}

/** Starts the demo putting itself together, once it's on the page. */
export function startBuilding(): void {
  const frame = document.getElementById("demo");
  const pane = document.querySelector<HTMLElement>(".landing-code");
  const codeBox = pane?.querySelector<HTMLElement>("code");
  const toggle = document.querySelector<HTMLButtonElement>(".landing-demo__pause");
  if (!frame || !pane || !codeBox || !toggle) return;

  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let inView = false;
  let held = false;
  let run = 0;
  let shownSource = DEMO_SOURCE;

  // Keeps room for the finished demo while it's put together, so the page
  // below it doesn't move, and makes the code as tall
  let room = 0;
  const stage = frame.parentElement ?? frame;
  const keepRoom = () => {
    room = Math.max(room, frame.firstElementChild?.getBoundingClientRect().height ?? 0);
    stage.style.setProperty("--landing-demo-height", `${room}px`);
  };
  keepRoom();
  addEventListener("resize", () => {
    room = 0;
    if (shownSource.length >= DEMO_SOURCE.length) keepRoom();
  });

  const show = (source: string, animate: boolean) => {
    const fresh = animate ? freshLines(shownSource, source) : new Set<number>();
    shownSource = source;
    codeBox.innerHTML = codeHtml(source, fresh);
    const before = frame.firstElementChild;
    const app = runDemo(source).render();
    frame.replaceChildren(app);
    if (source.length >= DEMO_SOURCE.length) keepRoom();
    if (!animate) return;
    if (before) freshElement(before, app)?.setAttribute("data-fresh", "");
    // Brings the new code into view
    const first = codeBox.querySelector<HTMLElement>(".landing-code__fresh");
    if (first) pane.scrollTo({ top: Math.max(0, first.offsetTop - pane.clientHeight / 3), behavior: "smooth" });
  };

  // Resolves after `ms` of time when the demo can be seen and isn't in use,
  // or never, if it's paused or started again in the meantime
  let last = 0;
  const wait = (ms: number, mine: number) =>
    new Promise<void>((resolve) => {
      const tick = (now: number) => {
        if (mine !== run) return;
        if (inView && !held) ms -= Math.min(now - last, 100);
        last = now;
        if (ms <= 0) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

  async function loop(mine: number) {
    for (;;) {
      for (let shown = 0; shown <= STEPS; shown++) {
        show(demoSource(shown), shown > 0);
        await wait(shown === 0 ? STEP_MS * 2 : STEP_MS, mine);
      }
      for (const theme of DEMO_THEMES) {
        show(demoSource(STEPS, theme), true);
        await wait(THEME_MS, mine);
      }
    }
  }

  const play = () => {
    playing = true;
    toggle.textContent = "Pause";
    last = performance.now();
    void loop(++run);
  };
  const pause = () => {
    playing = false;
    run++;
    toggle.textContent = "Play";
    show(DEMO_SOURCE, false);
    pane.scrollTop = 0;
  };
  toggle.addEventListener("click", () => (playing ? pause() : play()));

  new IntersectionObserver(([entry]) => (inView = entry?.isIntersecting ?? false)).observe(frame);
  const using = () => frame.matches(":hover") || frame.contains(document.activeElement);
  for (const event of ["pointerenter", "pointerleave", "focusin", "focusout"])
    frame.addEventListener(event, () => requestAnimationFrame(() => (held = using())));

  if (playing) play();
}
