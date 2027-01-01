import { describe, expect, it } from "vitest";

import { bar, barList, chartColor } from "../src/index.js";

const barHtml = (width: string, color = "", mark = "") =>
  `<svg aria-hidden="true" class="klods-bar${color}"><rect class="klods-bar__track" width="100%" height="100%"></rect><rect class="klods-bar__fill" width="${width}" height="100%"></rect>${mark}</svg>`;

describe("bar", () => {
  it("fills as much as the value is of max, which is 1 when left out", () => {
    expect(bar({ value: 0.25 }).toString()).toBe(barHtml("25%"));
    expect(bar({ value: 1, max: 3 }).toString()).toBe(barHtml("33.33%"));
  });

  it("never goes off either end, or breaks without a scale", () => {
    expect(bar({ value: 5, max: 4 }).toString()).toBe(barHtml("100%"));
    expect(bar({ value: -5, max: 4 }).toString()).toBe(barHtml("0%"));
    expect(bar({ value: 0, max: 0 }).toString()).toBe(barHtml("0%"));
    expect(bar({ value: NaN, max: 4 }).toString()).toBe(barHtml("0%"));
  });

  it("takes a chart color or a status color", () => {
    expect(bar({ value: 1, color: 3 }).toString()).toBe(barHtml("100%", " klods-chart-color-3"));
    expect(bar({ value: 1, color: "danger" }).toString()).toBe(barHtml("100%", " klods-chart-color-danger"));
    expect(chartColor("rest")).toBe("klods-chart-color-rest");
  });

  it("can have a mark", () => {
    expect(bar({ value: 1, max: 4, mark: 2 }).toString()).toBe(
      barHtml("25%", "", '<rect class="klods-bar__mark" x="50%" y="-25%" width="2" height="150%"></rect>')
    );
  });

  // Elements made without the SVG namespace aren't drawn
  it("renders a real SVG", () => {
    const svg = bar({ value: 1 }).render();
    expect(svg.namespaceURI).toBe("http://www.w3.org/2000/svg");
    expect(svg.firstElementChild?.namespaceURI).toBe("http://www.w3.org/2000/svg");
  });
});

describe("barList", () => {
  const row = (name: string, amount: string, width: string) =>
    `<li><div class="klods-bar-list__row"><span class="klods-bar-list__label"><span class="klods-bar-list__name">${name}</span></span><span class="klods-bar-list__amount">${amount}</span>${barHtml(width)}</div></li>`;

  it("draws every bar on the scale of the largest", () => {
    const items = [
      { label: "Apples", value: 8, amount: "8 kg" },
      { label: "Pears", value: 2 },
    ];
    expect(barList({ "aria-label": "Fruit", items }).toString()).toBe(
      `<ul aria-label="Fruit" class="klods-bar-list">${row("Apples", "8 kg", "100%")}${row("Pears", "2", "25%")}</ul>`
    );
  });

  it("makes room for a mark that's past every value", () => {
    const html = barList({ items: [{ label: "Apples", value: 5, mark: 10 }] }).toString();
    expect(html).toContain('__fill" width="50%"');
    expect(html).toContain('__mark" x="100%"');
  });

  it("draws the other bars when a value or mark isn't a number", () => {
    const html = barList({
      items: [
        { label: "Apples", value: 8 },
        { label: "Pears", value: NaN, amount: "?" },
        { label: "Plums", value: 4, mark: NaN },
      ],
    }).toString();
    expect([...html.matchAll(/__fill" width="([^"]+)"/g)].map((match) => match[1])).toEqual(["100%", "0%", "50%"]);
  });

  it("uses max as the scale, and a color for the whole list", () => {
    const html = barList({ max: 10, color: 2, items: [{ label: "Apples", value: 5, color: 4 }] }).toString();
    expect(html).toContain('<ul class="klods-bar-list klods-chart-color-2">');
    expect(html).toContain('<svg aria-hidden="true" class="klods-bar klods-chart-color-4">');
    expect(html).toContain('width="50%"');
  });

  it("makes a row a link, with its other attributes, and adds a note", () => {
    const html = barList({
      items: [{ label: "Apples", value: 5, href: "/apples", note: "From the garden", "data-id": "1" }],
    }).toString();
    expect(html).toContain('<li><a href="/apples" data-id="1" class="klods-bar-list__row">');
    expect(html).toContain('<span class="klods-bar-list__note">From the garden</span>');
  });

  it("can be empty", () => {
    expect(barList({ items: [] }).toString()).toBe('<ul class="klods-bar-list"></ul>');
  });
});
