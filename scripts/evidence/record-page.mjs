// Records one page flow for a LeClap evidence video: a Playwright screencast at the viewport size (what
// leclap.config.json declares) and the pointer track that LeClap draws the cursor from. The flow moves and clicks
// only through the `cursor` it receives, so every move lands in the track. See .agents/skills/pr-evidence/SKILL.md.
import fs from "node:fs";
import path from "node:path";

import { recordCursor } from "ffmpeg-video-composer";

/** A Playwright bounding box as a whole-pixel rect `{ x, y, w, h }`. */
export async function box(locator) {
  const b = await locator.boundingBox();

  if (!b) throw new Error("the element to measure is not on screen");

  return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
}

/** A rect clamped to the capture, so a focus or highlight never reaches past it. */
export function inside({ x, y, w, h }, size) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);

  return { x: x0, y: y0, w: Math.min(size.width, x + w) - x0, h: Math.min(size.height, y + h) - y0 };
}

export const tenth = (seconds) => Math.round(seconds * 10) / 10;

/**
 * Opens `url` in a fresh context recording at `size`, runs `flow(page, { cursor, now, size })` and writes
 * `<out>/<name>.webm` and `<out>/<name>.cursor.json`. `now()` is seconds on the capture clock. Returns what the flow
 * returns (its trim, step times, rects).
 */
export async function recordPage(browser, { url, size, out, name, colorScheme = "light", flow }) {
  const dir = path.join(out, `raw-${name}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  const context = await browser.newContext({ viewport: size, colorScheme, recordVideo: { dir, size } });
  const page = await context.newPage();
  // The video starts with the page: the track's clock starts with it, in capture pixels (scale 1 at this size).
  const start = performance.now();
  const cursor = recordCursor(page, { size });
  const now = () => (performance.now() - start) / 1000;

  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  const info = await flow(page, { cursor, now, size });
  const video = page.video();
  await context.close();

  fs.renameSync(await video.path(), path.join(out, `${name}.webm`));
  fs.writeFileSync(path.join(out, `${name}.cursor.json`), JSON.stringify(cursor.track()));
  fs.rmSync(dir, { recursive: true, force: true });

  return info;
}
