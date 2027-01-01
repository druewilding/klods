import { builder, tagBuilder } from "../core.js";

export type TableProps = {
  striped?: boolean;
  dense?: boolean;
};
export const tableWrap = builder({ tag: "div", base: "klods-table-wrap" });
export const table = builder<TableProps>({
  tag: "table",
  base: "klods-table",
  modifiers: {
    striped: "klods-table--striped",
    dense: "klods-table--dense",
  },
});
export const thead = tagBuilder("thead");
export const tbody = tagBuilder("tbody");
export const tr = tagBuilder("tr");

export type TableCellProps = {
  /** For numbers: lined up at the end of the column, with digits of equal width. Use it on the heading too. */
  numeric?: boolean;
};
export const th = builder<TableCellProps>({ tag: "th", base: "", modifiers: { numeric: "klods-numeric" } });
export const td = builder<TableCellProps>({ tag: "td", base: "", modifiers: { numeric: "klods-numeric" } });
