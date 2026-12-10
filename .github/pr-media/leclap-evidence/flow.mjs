// Flow for this PR's walkthrough video: the header theme menu on the home page, desktop and phone. Hover the sun,
// open the menu, pick Dark, then rest on the night page. `leclap capture` runs it once per viewport and records the
// screencast and the pointer track; the flow also writes the step times and focus regions it measured to
// build/evidence/leclap-evidence/<viewport>.timing.json, the numbers content.json carries.
//
// Usage, from the repository root, with the site served on port 4321 (a walkthrough has one
// side, recorded as "before"):
//   npx -y @leclap/cli@^0.10.0 capture before --flow .github/pr-media/leclap-evidence/flow.mjs \
//     --base-url http://127.0.0.1:4321 --cursor --content .github/pr-media/leclap-evidence/content.json \
//     --raw-dir build/evidence/leclap-evidence
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("build/evidence/leclap-evidence");
// Few, long moves: the render smooths the path, and each logged move samples the page cursor.
const GLIDE = 12;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tenth = (seconds) => Math.round(seconds * 10) / 10;

/** A Playwright bounding box as a whole-pixel rect `{ x, y, w, h }`. */
async function box(locator) {
  const b = await locator.boundingBox();

  if (!b) throw new Error("the element to measure is not on screen");

  return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
}

/** A rect clamped to the capture, so a focus never reaches past it. */
function inside({ x, y, w, h }, size) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);

  return { x: x0, y: y0, w: Math.min(size.width, x + w) - x0, h: Math.min(size.height, y + h) - y0 };
}

export default async function themeFlow({ page, cursor, viewport, baseUrl }) {
  const size = { width: viewport.width, height: viewport.height };
  const clock = performance.now();
  const now = () => (performance.now() - clock) / 1000;

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await sleep(900);
  // The phone shows the sticky bar's instance of the toggle, the desktop the static header's: take the visible one.
  const toggle = page.locator(".theme-toggle__button:visible").first();
  const menuId = await toggle.getAttribute("aria-controls");
  const button = await box(toggle);
  // The pointer starts over the title, then the walk begins.
  const title = await box(page.locator(`a[href="/"][aria-label$=", home"]:visible`).first());
  await cursor.move(title.x + title.w * 0.5, title.y + title.h * 0.5);
  const start = now();
  await sleep(700);
  const steps = [];

  steps.push({
    at: now() - start,
    focus: inside({ ...button, x: button.x - 16, y: button.y - 12, w: button.w + 32, h: button.h + 24 }, size),
  });
  await cursor.move(button.x + button.w / 2, button.y + button.h / 2, { steps: GLIDE });
  await sleep(700);
  await cursor.click(toggle, { steps: 1 });
  await sleep(900);

  const menu = page.locator(`#${menuId}`);
  steps.push({ at: now() - start, focus: inside(await box(menu), size) });
  await cursor.click(menu.locator('[data-theme-value="dark"]'), { steps: GLIDE });
  await sleep(1400);

  steps.push({ at: now() - start });
  const card = await box(page.locator(".latest-posts__lead"));
  await cursor.move(card.x + card.w * 0.45, Math.min(card.y + card.h * 0.5, size.height - 60), { steps: GLIDE });
  await sleep(2600);

  fs.mkdirSync(OUT, { recursive: true });
  const timing = { trim: tenth(start - 0.2), end: now() - start, steps };
  fs.writeFileSync(path.join(OUT, `${viewport.name}.timing.json`), `${JSON.stringify(timing, null, 2)}\n`);
}
