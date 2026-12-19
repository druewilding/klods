import { describe, expect, it } from "vitest";

import { card, cardLink, cardTitle } from "../src/index.js";

describe("cardLink", () => {
  it("is a link when it has an href", () => {
    expect(cardLink({ href: "/scarf" }, "Scarf").toString()).toBe(
      '<a href="/scarf" class="klods-card__link">Scarf</a>'
    );
  });

  it("is a button when it has no href", () => {
    expect(cardLink("Scarf").toString()).toBe('<button type="button" class="klods-card__link">Scarf</button>');
  });

  it("keeps extra classes", () => {
    expect(cardLink({ href: "#", class: "extra" }, "Scarf").toString()).toBe(
      '<a href="#" class="klods-card__link extra">Scarf</a>'
    );
  });

  it("goes in the title of a clickable card", () => {
    expect(card({ clickable: true }, [cardTitle(cardLink({ href: "#" }, "Scarf"))]).toString()).toBe(
      '<div class="klods-card klods-card--clickable"><h3 class="klods-card__title"><a href="#" class="klods-card__link">Scarf</a></h3></div>'
    );
  });
});
