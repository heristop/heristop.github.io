import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { losslessCompressPng } from "@napi-rs/image";
import sharp from "sharp";
import type { AstroIntegration } from "astro";

// Work on Vite's output only. Keep the original artwork, asset URLs and browser bundle intact.
export async function optimizePng(directory: string) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".png"));
  let saved = 0;
  let optimized = 0;
  const rgba = (data: Buffer) => sharp(data, { failOn: "warning" }).ensureAlpha().raw().toBuffer();

  // Bound the number of decoded buffers in memory, even for large sprite sheets.
  async function worker() {
    for (let entry = files.pop(); entry; entry = files.pop()) {
      const file = join(entry.parentPath, entry.name);
      const source = await readFile(file);
      // The RGBA check below only covers single-frame images up to 8 bits per channel.
      // IHDR stores width and height at bytes 16–23, then bit depth. APNG carries acTL.
      if (source[24] > 8 || source.includes("acTL")) continue;
      const result = await losslessCompressPng(source, { strip: false });
      if (result.length >= source.length) continue;
      if (!source.subarray(16, 24).equals(result.subarray(16, 24))) continue;
      if (!(await rgba(source)).equals(await rgba(result))) continue;
      await writeFile(file, result);
      saved += source.length - result.length;
      optimized++;
    }
  }

  await Promise.all([worker(), worker(), worker()]);
  return { optimized, saved };
}

export default function pngOutput(): AstroIntegration {
  let assets: string;
  return {
    name: "optimize-png",
    hooks: {
      "astro:config:done": ({ config }) => {
        assets = config.build.assets;
      },
      "astro:build:done": async ({ dir, logger }) => {
        const { optimized, saved } = await optimizePng(join(fileURLToPath(dir), assets));
        logger.info(`Optimized ${optimized} PNGs, saved ${saved} bytes`);
      },
    },
  };
}
