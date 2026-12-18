import { describe, expect, it } from "vitest";

import { branchIcon, branchPlusIcon, downloadIcon, fetchIcon, folderIcon, uploadIcon } from "../src/index.js";

// Drawn as Graft's: 1.5 lines in currentColor, on klods' 16 × 16 grid
const STROKE = '<g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">';

describe.each([
  ["branchIcon", branchIcon],
  ["branchPlusIcon", branchPlusIcon],
  ["downloadIcon", downloadIcon],
  ["fetchIcon", fetchIcon],
  ["folderIcon", folderIcon],
  ["uploadIcon", uploadIcon],
])("%s", (_, icon) => {
  it("draws on the 16 × 16 grid, in currentColor", () => {
    const html = icon().toString();
    expect(html).toMatch(
      /^<span aria-hidden="true" class="klods-icon"><svg width="20" height="20" viewBox="0 0 16 16"/
    );
    expect(html).toContain(STROKE);
  });

  it("takes a size and a label", () => {
    const html = icon({ size: "large", label: "Branch" }).toString();
    expect(html).toContain('aria-label="Branch" role="img"');
    expect(html).toContain('width="32" height="32"');
  });
});
