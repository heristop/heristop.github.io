// Flow for the compare sample: the same page twice, picking Light (before) then Dark (after) from the theme menu,
// with a synthetic "signed in" chip that the video redacts. THEME (light or dark) is the one thing that differs per
// side. The flow also writes the header and chip rects it measured to
// build/evidence/leclap-evidence/compare-<side>.timing.json, the numbers compare.content.json carries (or pass
// --highlight ".site-header__container" and --redact "#synthetic-account" to let the CLI measure them).
//
// Usage, from the repository root, with the site served on port 4321. The sample is desktop-only: add
// `--config <a copy of leclap.config.json that lists only the desktop viewport>` to both commands.
//   THEME=light npx -y @leclap/cli@^0.10.0 capture before --flow .github/pr-media/leclap-evidence/samples/flow-compare.mjs \
//     --base-url http://127.0.0.1:4321 --cursor --redact "#synthetic-account" \
//     --content .github/pr-media/leclap-evidence/samples/compare.content.json --raw-dir build/evidence/leclap-evidence
//   THEME=dark npx -y @leclap/cli@^0.10.0 capture after --flow .github/pr-media/leclap-evidence/samples/flow-compare.mjs \
//     --base-url http://127.0.0.1:4321 --cursor --redact "#synthetic-account" --highlight ".site-header__container" \
//     --content .github/pr-media/leclap-evidence/samples/compare.content.json --raw-dir build/evidence/leclap-evidence
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("build/evidence/leclap-evidence");
// Both panes pick their theme at this second of the clip; the freeze lands once the page has settled.
const PICK_AT = 2.4;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tenth = (seconds) => Math.round(seconds * 10) / 10;

// Synthetic private data, so the sample shows a redaction without exposing anything real.
const CHIP = `
  const chip = document.createElement("div");
  chip.id = "synthetic-account";
  chip.textContent = "Signed in as jane.doe@example.com";
  Object.assign(chip.style, { position: "fixed", left: "24px", bottom: "24px", padding: "10px 16px", zIndex: 9999,
    font: "600 15px Comfortaa, sans-serif", borderRadius: "999px", background: "#94385d", color: "#fcfaf6" });
  document.body.append(chip);
`;

/** A Playwright bounding box as a whole-pixel rect `{ x, y, w, h }`. */
async function box(locator) {
  const b = await locator.boundingBox();

  if (!b) throw new Error("the element to measure is not on screen");

  return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
}

/** A rect clamped to the capture. */
function inside({ x, y, w, h }, size) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);

  return { x: x0, y: y0, w: Math.min(size.width, x + w) - x0, h: Math.min(size.height, y + h) - y0 };
}

export default async function pickFlow({ page, cursor, viewport, baseUrl }) {
  const value = process.env.THEME ?? "light";
  const size = { width: viewport.width, height: viewport.height };
  const clock = performance.now();
  const now = () => (performance.now() - clock) / 1000;

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(CHIP);
  await sleep(800);
  const toggle = page.locator(".theme-toggle__button:visible").first();
  const menuId = await toggle.getAttribute("aria-controls");
  const title = await box(page.locator('a[href="/"][aria-label$=", home"]:visible').first());
  await cursor.move(title.x + title.w * 0.5, title.y + title.h * 0.5);
  await sleep(500);
  await cursor.click(toggle, { steps: 12 });
  await sleep(700);
  await cursor.click(page.locator(`#${menuId} [data-theme-value="${value}"]`), { steps: 10 });
  const picked = now();
  await sleep(2600);
  const header = await box(page.locator(".site-header__container").first());
  const chip = await box(page.locator("#synthetic-account"));
  await sleep(1600);

  fs.mkdirSync(OUT, { recursive: true });
  const timing = { trim: tenth(picked - PICK_AT), header: inside(header, size), chip: inside(chip, size) };
  const side = value === "light" ? "before" : "after";
  fs.writeFileSync(path.join(OUT, `compare-${side}.timing.json`), `${JSON.stringify(timing, null, 2)}\n`);
}
