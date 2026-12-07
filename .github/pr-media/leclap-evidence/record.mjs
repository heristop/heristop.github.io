// Records the header theme menu on the home page, desktop and phone, for this PR's walkthrough video: hover the
// sun, open the menu, pick Dark, then rest on the night page. Writes build/evidence/leclap-evidence/{desktop,phone}
// .webm and .cursor.json, then the trims, step times, focus regions and track paths into content.json beside it.
//
// Usage: node .github/pr-media/leclap-evidence/record.mjs   with BASE (default http://127.0.0.1:4321) serving the site
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

import { box, inside, recordPage, tenth } from "../../../scripts/evidence/record-page.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const OUT = path.join(ROOT, "build/evidence/leclap-evidence");
const CONTENT = path.join(import.meta.dirname, "content.json");
const BASE = process.env.BASE ?? "http://127.0.0.1:4321";
// The sizes leclap.config.json declares: a capture recorded at another size is refused.
const house = JSON.parse(fs.readFileSync(path.join(ROOT, "leclap.config.json"), "utf8"));
const VIEWPORTS = Object.fromEntries(house.viewports.map(({ name, width, height }) => [name, { width, height }]));
// Few, long moves: the render smooths the path, and each logged move samples the page cursor.
const GLIDE = 12;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function themeFlow(page, { cursor, now, size }) {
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

  steps.push({ at: now() - start, focus: inside({ ...button, x: button.x - 16, y: button.y - 12, w: button.w + 32, h: button.h + 24 }, size) });
  await cursor.move(button.x + button.w / 2, button.y + button.h / 2, { steps: GLIDE });
  await sleep(700);
  await cursor.click(toggle, { steps: 1 });
  await sleep(900);

  const menu = page.locator(`#${menuId}`);
  steps.push({ at: now() - start, focus: inside(await box(menu), size) });
  const dark = menu.locator('[data-theme-value="dark"]');
  await cursor.click(dark, { steps: GLIDE });
  await sleep(1400);

  steps.push({ at: now() - start });
  const card = await box(page.locator(".latest-posts__lead"));
  await cursor.move(card.x + card.w * 0.45, Math.min(card.y + card.h * 0.5, size.height - 60), { steps: GLIDE });
  await sleep(2600);

  return { trim: tenth(start - 0.2), end: now() - start, steps };
}

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const timing = {};

for (const [name, size] of Object.entries(VIEWPORTS)) {
  timing[name] = await recordPage(browser, { url: `${BASE}/`, size, out: OUT, name, flow: themeFlow });
}

await browser.close();

const track = (name) => path.relative(import.meta.dirname, path.join(OUT, `${name}.cursor.json`));
const capture = (name) => path.relative(import.meta.dirname, path.join(OUT, `${name}.webm`));
const content = JSON.parse(fs.readFileSync(CONTENT, "utf8"));

for (const viewport of content.viewports) {
  const measured = timing[viewport.name];
  const side = viewport.sides[0];
  side.capture = capture(viewport.name);
  side.cursor = track(viewport.name);
  side.trim = measured.trim;
  viewport.clipSeconds = tenth(measured.end - 0.2);
  viewport.steps = viewport.steps.map((step, i) => {
    const { focus } = measured.steps[i];
    const at = tenth(measured.steps[i].at + 0.2);

    return focus ? { ...step, at, focus } : { text: step.text, at };
  });
}

fs.writeFileSync(CONTENT, `${JSON.stringify(content, null, 2)}\n`);
console.log(JSON.stringify(timing, null, 2));
