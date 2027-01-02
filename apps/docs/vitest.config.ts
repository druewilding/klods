import { defineConfig } from "vitest/config";

export default defineConfig({
  // The real build puts klods-js's version here
  define: { __KLODS_VERSION__: JSON.stringify("0.0.0") },
  test: {
    include: ["test/**/*.test.ts"],
  },
});
