import type { KlodsNode } from "klods-js";
import { input, inputStack, option, select, textarea } from "klods-js";

import { example } from "../../example.js";

export const label = "Input stack";
export const anchor = "input-stack";

export const examples: KlodsNode[] = [
  example({
    title: "Input stack",
    description:
      "Inputs one above another in one frame, with a line between them, like a commit's subject and description. The frame shows the focus, as for one input. Give the stack an `aria-label`, and each control its own.",
    render: () =>
      inputStack({ "aria-label": "Commit message" }, [
        input({ placeholder: "Subject", "aria-label": "Subject" }),
        textarea({ rows: 3, placeholder: "Description (optional)", "aria-label": "Description" }),
      ]),
  }),
  example({
    title: "Input stack — with a select",
    description: "It takes any number of inputs, selects and textareas.",
    render: () =>
      inputStack({ "aria-label": "Address" }, [
        input({ placeholder: "Street", "aria-label": "Street", autocomplete: "street-address" }),
        input({ placeholder: "City", "aria-label": "City", autocomplete: "address-level2" }),
        select({ "aria-label": "Country", autocomplete: "country-name" }, [
          option("Denmark"),
          option("Sweden"),
          option("Norway"),
        ]),
      ]),
  }),
];
