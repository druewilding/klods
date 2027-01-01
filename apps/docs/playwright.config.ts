import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/visual",
  fullyParallel: true,
  workers: 4,
  reporter: [["html", { open: "never" }]],
  snapshotDir: "tests/visual/snapshots",
  snapshotPathTemplate: "{snapshotDir}/{arg}{ext}",
  // Playwright's default per-pixel threshold (0.2) ignores small color
  // changes, such as one red swapped for another. 0.05 still allows for
  // antialiasing but catches color token changes.
  // Chromium can draw a pixel or two of the previews' dashed borders differently
  // when an example is added above them, so up to 4 pixels may differ.
  // The stylesheet hides what changes without klods looking any different.
  expect: { toHaveScreenshot: { threshold: 0.05, maxDiffPixels: 4, stylePath: "./tests/visual/screenshots.css" } },
  use: {
    baseURL: "http://localhost:4173",
    viewport: { width: 1280, height: 720 },
    // Disable animations for stable screenshots
    reducedMotion: "reduce",
    // Chromium smooths text with faint colored edges, but not in a piece it
    // draws on a layer of its own, such as a button that might overlap
    // something moving. Which pieces get one can change from one run to the
    // next, so the edges are always gray here.
    launchOptions: { args: ["--disable-lcd-text"] },
  },
  // Run through tests/visual/docker.sh, so this starts inside Docker
  webServer: {
    command: "node tests/visual/serve.mjs",
    url: "http://localhost:4173/klods/",
  },
});
