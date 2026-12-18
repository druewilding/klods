import { describe, expect, it } from "vitest";

import { button, modalClose } from "../src/index.js";

describe("button", () => {
  it("renders a button that doesn't submit forms", () => {
    expect(button("Save").toString()).toBe('<button type="button" class="klods-button">Save</button>');
  });

  it("adds a variant modifier", () => {
    expect(button({ variant: "primary" }, "Save").toString()).toBe(
      '<button type="button" class="klods-button klods-button--primary">Save</button>'
    );
  });

  it("renders a link when given href", () => {
    expect(button({ href: "/docs" }, "Docs").toString()).toBe('<a href="/docs" class="klods-button">Docs</a>');
  });

  // klods-css dims a button by :disabled, and a link by aria-disabled
  it("adds disabled, which klods-css dims", () => {
    expect(button({ variant: "ghost", disabled: true }, "Save").toString()).toBe(
      '<button type="button" disabled class="klods-button klods-button--ghost">Save</button>'
    );
  });

  it("leaves out disabled when it's false", () => {
    expect(button({ disabled: false }, "Save").toString()).toBe(
      '<button type="button" class="klods-button">Save</button>'
    );
  });

  it("passes aria-disabled through to a link", () => {
    expect(button({ href: "/docs", "aria-disabled": "true" }, "Docs").toString()).toBe(
      '<a href="/docs" aria-disabled="true" class="klods-button">Docs</a>'
    );
  });
});

describe("modalClose", () => {
  it("renders the × button", () => {
    expect(modalClose().toString()).toBe(
      '<button type="button" aria-label="Close" class="klods-modal__close"></button>'
    );
  });

  // klods-css dims it by :disabled, for a modal that can't be closed yet
  it("adds disabled", () => {
    expect(modalClose({ disabled: true }).toString()).toBe(
      '<button type="button" aria-label="Close" disabled class="klods-modal__close"></button>'
    );
  });
});
