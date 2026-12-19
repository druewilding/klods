import type { KlodsNode } from "klods-js";
import { field, progress, stack } from "klods-js";

import { example } from "../../example.js";

export const label = "Progress";
export const anchor = "progress";

export const examples: KlodsNode[] = [
  example({
    title: "Progress",
    description:
      "A thin bar that shows how far along something is. It's the browser's own `<progress>`, so screen readers say how far along it is. `max` is 1 unless you set it. Name it with a `<label>`, as `field` does here, or with `label`.",
    render: () => field({ label: "Step 4 of 70" }, (id) => progress({ id, value: 4, max: 70 })),
  }),
  example({
    title: "Progress — colors",
    render: () =>
      stack({ gap: 3 }, [
        progress({ value: 0.7, label: "Default" }),
        progress({ variant: "success", value: 1, label: "Success" }),
        progress({ variant: "info", value: 0.5, label: "Info" }),
        progress({ variant: "warning", value: 0.85, label: "Warning" }),
        progress({ variant: "danger", value: 0.95, label: "Danger" }),
      ]),
  }),
  example({
    title: "Progress — not known yet",
    description:
      "Leave out `value` while nobody knows how far along it is, and a short bar slides along instead. With reduced motion it slides slowly.",
    render: () => progress({ label: "Loading" }),
  }),
  example({
    title: "Progress — height",
    description: "Set its `height` to make it thinner or thicker.",
    render: () =>
      stack({ gap: 3 }, [
        progress({ value: 0.4, label: "Thin", style: "height: var(--klods-space-1)" }),
        progress({ value: 0.4, label: "Thick", style: "height: var(--klods-space-4)" }),
      ]),
  }),
];
