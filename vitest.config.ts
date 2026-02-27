import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    benchmark: {
      include: ["src/bench/**/*.bench.ts"],
    },
    globalSetup: ["src/setup.ts"],
  },
});
