import type { KlodsNode } from "klods-js";
import { h2, p, stack } from "klods-js";

export interface ChartModule {
  label: string;
  anchor: string;
  examples: KlodsNode[];
}

// Numbered, so that they come in the order they're easiest to read in.
const modules = import.meta.glob<ChartModule>("./charts/*.ts", { eager: true });

const charts = Object.values(modules);

export type ChartLink = { label: string; anchor: string };

export const chartLinks: ChartLink[] = charts.map((m) => ({ label: m.label, anchor: m.anchor }));

export function renderChartsSection(): KlodsNode {
  return stack({ gap: 5 }, [
    h2("Charts"),
    p(
      { class: "klods-lead" },
      "Small charts made of HTML and SVG, in your theme's colors. They need no chart library."
    ),
    ...charts.flatMap((m) => m.examples),
  ]);
}
