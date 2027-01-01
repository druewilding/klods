import { describe, expect, it } from "vitest";

import { listItem, numeric, optgroup, option, select, stat, td, th } from "../src/index.js";

describe("numeric", () => {
  it("is a span with digits that line up", () => {
    expect(numeric("€42.50").toString()).toBe('<span class="klods-numeric">€42.50</span>');
  });

  it("can have a status color", () => {
    expect(numeric({ variant: "success" }, "+€40.00").toString()).toBe(
      '<span class="klods-numeric klods-text-success">+€40.00</span>'
    );
    expect(numeric({ variant: "default" }, 3).toString()).toBe('<span class="klods-numeric">3</span>');
  });
});

describe("table cells", () => {
  it("have no class of their own", () => {
    expect(td("Merino").toString()).toBe("<td>Merino</td>");
    expect(th({ scope: "col" }, "Yarn").toString()).toBe('<th scope="col">Yarn</th>');
  });

  it("can be for numbers, and keep other classes", () => {
    expect(th({ numeric: true }, "Price").toString()).toBe('<th class="klods-numeric">Price</th>');
    expect(td({ numeric: true, class: "x" }, 0).toString()).toBe('<td class="klods-numeric x">0</td>');
    expect(td({ numeric: false }, "12").toString()).toBe("<td>12</td>");
  });
});

describe("stat", () => {
  it("is a big number", () => {
    expect(stat("€10").toString()).toBe('<div class="klods-stat"><span class="klods-stat__value">€10</span></div>');
  });

  it("can have a label, a status color and other attributes", () => {
    expect(stat({ label: "Money in", variant: "success", id: "in", class: "x" }, "+€10").toString()).toBe(
      '<div id="in" class="klods-stat x"><span class="klods-stat__label">Money in</span>' +
        '<span class="klods-stat__value klods-text-success">+€10</span></div>'
    );
  });
});

describe("listItem note", () => {
  const content = 'Yarn<span class="klods-list__note">Crafts</span>';

  it("is a second line in the content", () => {
    expect(listItem({ note: "Crafts" }, "Yarn").toString()).toBe(
      `<li class="klods-list__item"><span class="klods-list__content">${content}</span></li>`
    );
  });

  it("works in a link, with a trailing slot", () => {
    expect(listItem({ href: "/yarn", note: "Crafts", trail: "1" }, "Yarn").toString()).toBe(
      '<li class="klods-list__item klods-list__item--link"><a href="/yarn" class="klods-list__link">' +
        `<span class="klods-list__content">${content}</span><span class="klods-list__trail">1</span></a></li>`
    );
  });
});

describe("optgroup", () => {
  it("names a group of options", () => {
    expect(select(optgroup({ label: "Nordic" }, [option("Denmark"), option("Norway")])).toString()).toBe(
      '<div class="klods-select-wrapper"><select class="klods-select"><optgroup label="Nordic">' +
        "<option>Denmark</option><option>Norway</option></optgroup></select></div>"
    );
  });
});
