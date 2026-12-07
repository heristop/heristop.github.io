// Sample for the compare case: the same flow twice on the home page, picking Light (before) then Dark (after) from the
// theme menu, with a synthetic "signed in" chip that the video redacts. Writes build/evidence/leclap-evidence/
// compare-{before,after}.webm and .cursor.json, then the trims, highlight, redact rects and tracks into
// compare.content.json beside it.
//
// Usage: node .github/pr-media/leclap-evidence/samples/record-compare.mjs   with BASE serving the site
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

import { box, inside, recordPage, tenth } from "../../../../scripts/evidence/record-page.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../../..");
const OUT = path.join(ROOT, "build/evidence/leclap-evidence");
const CONTENT = path.join(import.meta.dirname, "compare.content.json");
const BASE = process.env.BASE ?? "http://127.0.0.1:4321";
const house = JSON.parse(fs.readFileSync(path.join(ROOT, "leclap.config.json"), "utf8"));
const SIZE = house.viewports.find((viewport) => viewport.name === "desktop");
const size = { width: SIZE.width, height: SIZE.height };
// Both panes pick their theme at this second of the clip; the freeze lands once the page has settled.
const PICK_AT = 2.4;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Synthetic private data, so the sample shows a redaction without exposing anything real.
const CHIP = `
  const chip = document.createElement("div");
  chip.id = "synthetic-account";
  chip.textContent = "Signed in as jane.doe@example.com";
  Object.assign(chip.style, { position: "fixed", left: "24px", bottom: "24px", padding: "10px 16px", zIndex: 9999,
    font: "600 15px Comfortaa, sans-serif", borderRadius: "999px", background: "#94385d", color: "#fcfaf6" });
  document.body.append(chip);
`;

function pickFlow(value) {
  return async (page, { cursor, now }) => {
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

    return { trim: tenth(picked - PICK_AT), header: inside(header, size), chip: inside(chip, size) };
  };
}

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const before = await recordPage(browser, { url: `${BASE}/`, size, out: OUT, name: "compare-before", flow: pickFlow("light") });
const after = await recordPage(browser, { url: `${BASE}/`, size, out: OUT, name: "compare-after", flow: pickFlow("dark") });
await browser.close();

const rel = (file) => path.relative(import.meta.dirname, path.join(OUT, file));
const content = JSON.parse(fs.readFileSync(CONTENT, "utf8"));
const viewport = content.viewports[0];
viewport.freeze = { at: tenth(PICK_AT + 1.2) };
[before, after].forEach((measured, index) => {
  const side = viewport.sides[index];
  const name = index === 0 ? "compare-before" : "compare-after";
  side.capture = rel(`${name}.webm`);
  side.cursor = rel(`${name}.cursor.json`);
  side.trim = measured.trim;
  side.redact = [measured.chip];
});
viewport.sides[1].highlight = after.header;
fs.writeFileSync(CONTENT, `${JSON.stringify(content, null, 2)}\n`);
console.log(JSON.stringify({ before, after }, null, 2));
