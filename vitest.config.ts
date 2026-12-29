import { globSync } from "node:fs";
import { basename, dirname } from "node:path";
import { defineConfig } from "vitest/config";
import { sharedTest } from "./vitest.shared.ts";

const maxWorkers = 3;

export default defineConfig({
  test: {
    maxWorkers,
    projects: [
      {
        test: {
          ...sharedTest,
          name: "site",
          include: ["tests/**/*.test.{ts,tsx}"],
          exclude: ["tests/visual/**", "tests/astro/**"],
        },
      },
      // External project configs do not inherit the root worker limit. Vitest
      // requires all projects in one sequence group to use the same limit.
      { extends: "tests/astro/vitest.config.ts", test: { name: "astro-components", maxWorkers } },
      ...globSync("packages/*/vitest.config.ts", { cwd: import.meta.dirname }).map((file) => ({
        extends: file,
        root: dirname(file),
        test: { name: basename(dirname(file)), maxWorkers },
      })),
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
