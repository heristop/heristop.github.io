import { defineConfig } from "vitest/config";
import { sharedTest } from "./vitest.shared.ts";

export default defineConfig({
  test: {
    maxWorkers: 3,
    projects: [
      {
        test: {
          ...sharedTest,
          name: "site",
          include: ["tests/**/*.test.{ts,tsx}"],
          exclude: ["tests/visual/**", "tests/astro/**"],
        },
      },
      "tests/astro/vitest.config.ts",
      "packages/*/vitest.config.ts",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "src/components/client/**/*.{ts,tsx}",
        "src/plugins/**/*.ts",
        "packages/*/src/**/*.{ts,tsx}",
      ],
    },
  },
});
