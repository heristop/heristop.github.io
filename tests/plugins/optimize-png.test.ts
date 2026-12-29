import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { expect, it } from "vitest";
import { optimizePng } from "../../src/plugins/optimize-png";

it("compresses emitted PNGs once, preserving translucent colors and unrelated assets", async () => {
  const root = await mkdtemp(join(tmpdir(), "png-output-"));
  try {
    await mkdir(join(root, "art"));
    const file = join(root, "art", "sprite.png");
    const other = join(root, "sprite.webp");
    const source = await sharp({
      create: { width: 96, height: 48, channels: 4, background: "#adcd3480" },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    await writeFile(file, source);
    await writeFile(other, "unchanged");
    const summary = await optimizePng(root);
    const result = await readFile(file);
    expect(result.length).toBeLessThan(source.length);
    expect(summary).toEqual({ optimized: 1, saved: source.length - result.length });
    expect(await sharp(result).ensureAlpha().raw().toBuffer()).toEqual(
      await sharp(source).ensureAlpha().raw().toBuffer(),
    );
    expect(await readFile(other, "utf8")).toBe("unchanged");
    expect(await optimizePng(root)).toEqual({ optimized: 0, saved: 0 });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
