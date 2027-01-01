import { fileURLToPath } from "node:url";

import { compile } from "sass";
import { describe, expect, it } from "vitest";

// Whether the chart colors can be told apart, also by people who see colors
// differently. It's worked out, as it can't be judged by eye.

type Triple = [number, number, number];

const css = compile(fileURLToPath(new URL("../../../packages/klods-css/src/klods.scss", import.meta.url))).css;

// A theme can set a token twice, first from the light theme it builds on: the
// last one counts. One that points at another token gives that one's color.
function token(theme: string, name: string): string {
  const rule = css.split(`[data-theme=${theme}] {`)[1]!.split("}")[0]!;
  const value = [...rule.matchAll(new RegExp(`${name}:\\s*([^;]+);`, "g"))].at(-1)![1]!;
  const other = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return other ? token(theme, other) : value;
}

const times = (rows: Triple[], [a, b, c]: Triple) => rows.map(([x, y, z]) => x * a + y * b + z * c) as Triple;

function linear(hex: string): Triple {
  return [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as Triple;
}

// OKLab, where a distance is about how different two colors look
function oklab(rgb: Triple): Triple {
  const cones = times(
    [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ],
    rgb.map((part) => Math.min(Math.max(part, 0), 1)) as Triple
  ).map(Math.cbrt) as Triple;
  return times(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    cones
  );
}

// How colors look without one kind of cone (Machado, Oliveira and Fernandes, 2009)
const SEEING: Record<string, Triple[]> = {
  "full color vision": [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

function difference(a: string, b: string, seeing: Triple[]): number {
  const [one, two] = [a, b].map((hex) => oklab(times(seeing, linear(hex)))) as [Triple, Triple];
  return 100 * Math.hypot(...one.map((part, i) => part - two[i]!));
}

function contrast(a: string, b: string): number {
  const [light, dark] = [a, b]
    .map((hex) => times([[0.2126, 0.7152, 0.0722]] as Triple[], linear(hex))[0])
    .sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const COLORS = ["1", "2", "3", "4", "5", "6", "7"];
const STATUSES = ["success", "warning", "danger", "info"];

// Which can touch in a ring of any size: each and the next, the last and the
// first, and any of them and the rest
const TOUCHING = [
  ...COLORS.slice(1).map((color, i) => [COLORS[i]!, color]),
  ...COLORS.slice(2).map((color) => ["1", color]),
  ...COLORS.map((color) => [color, "rest"]),
] as Array<[string, string]>;

describe.each(["light", "dark", "playful", "brutalist"])("chart colors in the %s theme", (theme) => {
  const color = (name: string) => token(theme, `--klods-chart-${name}`);

  it.each(Object.entries(SEEING))("can be told apart where they touch, with %s", (name, seeing) => {
    const enough = name === "full color vision" ? 15 : 8;
    const tooClose = TOUCHING.map(([a, b]) => ({ a, b, apart: difference(color(a), color(b), seeing) }));
    expect(tooClose.filter(({ apart }) => apart < enough)).toEqual([]);
  });

  // Color 1 is what most charts are drawn in, so a bar that's gone over has to
  // stand out from it
  it.each(STATUSES)("%s can be told apart from color 1", (status) => {
    for (const [name, seeing] of Object.entries(SEEING)) {
      // Tritanopia is very rare, and there aren't enough colors to go around
      const enough = name === "full color vision" ? 15 : name === "tritanopia" ? 6 : 8;
      expect(difference(color("1"), color(status), seeing), name).toBeGreaterThanOrEqual(enough);
    }
  });

  // The last is the track behind a bar
  it.each(["bg", "surface", "surface-2"])("show on --klods-color-%s", (name) => {
    const background = token(theme, `--klods-color-${name}`);
    for (const shown of [...COLORS, ...STATUSES]) {
      expect(contrast(color(shown), background), shown).toBeGreaterThanOrEqual(3);
    }
    // The rest is meant to be quieter
    expect(contrast(color("rest"), background), "rest").toBeGreaterThanOrEqual(2.25);
  });
});
