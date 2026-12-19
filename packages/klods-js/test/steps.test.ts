import { describe, expect, it } from "vitest";

import { step, steps } from "../src/index.js";

describe("steps", () => {
  it("is an ordered list", () => {
    expect(steps([step("Cast on")]).toString()).toBe(
      '<ol class="klods-list klods-list--steps"><li class="klods-list__item"><span class="klods-list__content">Cast on</span></li></ol>'
    );
  });

  it("can be flush", () => {
    expect(steps({ flush: true }).toString()).toBe('<ol class="klods-list klods-list--steps klods-list--flush"></ol>');
  });
});

describe("step", () => {
  it("says it's done to screen readers", () => {
    expect(step({ done: true }, "Cast on").toString()).toBe(
      '<li class="klods-list__item klods-list__item--done"><span class="klods-list__content">Cast on</span><span class="klods-sr-only"> (done)</span></li>'
    );
  });

  it("takes another word for done", () => {
    expect(step({ done: true, doneLabel: "færdig" }, "Slå op").toString()).toContain(
      '<span class="klods-sr-only"> (færdig)</span>'
    );
  });

  it("marks the current step with aria-current", () => {
    expect(step({ current: true }, "Knit").toString()).toBe(
      '<li aria-current="step" class="klods-list__item klods-list__item--current"><span class="klods-list__content">Knit</span></li>'
    );
  });

  it("is a link with an href, with aria-current on the link", () => {
    expect(step({ href: "#knit", done: true, current: true }, "Knit").toString()).toBe(
      '<li class="klods-list__item klods-list__item--link klods-list__item--done klods-list__item--current"><a href="#knit" class="klods-list__link" aria-current="step"><span class="klods-list__content">Knit</span><span class="klods-sr-only"> (done)</span></a></li>'
    );
  });

  it("is a button with an onClick", () => {
    const node = step({ onClick: () => {} }, "Bind off");
    expect(node.toString()).toBe(
      '<li class="klods-list__item klods-list__item--link"><button type="button" class="klods-list__link"><span class="klods-list__content">Bind off</span></button></li>'
    );
  });
});
