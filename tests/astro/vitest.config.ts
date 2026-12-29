import { fileURLToPath } from "node:url";
import { getViteConfig } from "astro/config";
import type { InlineConfig } from "vitest/node";

// Render components through Astro's container API and resolve tests relative
// to this project even when the runner starts at the workspace root.
// Astro and the workspace test runner use different versions of Vite.
const config: Parameters<typeof getViteConfig>[0] & { test: InlineConfig } = {
  test: {
    name: "astro-components",
    environment: "node",
    include: [fileURLToPath(new URL("./*.test.ts", import.meta.url))],
  },
};

export default getViteConfig(config);
