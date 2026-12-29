import { expect, test } from "@playwright/test";

test.describe("responsive footer portrait", () => {
  test.use({ deviceScaleFactor: 2 });

  test("keeps the laptop and shoulders in place when the head turns", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const portrait = page.locator("[data-footer-portrait]");
    await portrait.scrollIntoViewIfNeeded();
    const image = portrait.locator("img");
    await image.evaluate((img: HTMLImageElement) => img.decode());
    const canvas = portrait.locator("canvas");
    if (!(await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches))) {
      await expect(image).toBeVisible();
      await expect(canvas).toBeHidden();
      return;
    }

    await expect(canvas).toBeVisible();
    const bodyMatchesImage = () =>
      canvas.evaluate((el: HTMLCanvasElement) => {
        // Compare the entire stationary part with the uncropped responsive image.
        const reference = document.createElement("canvas");
        const size = el.width;
        reference.width = reference.height = size;
        const ctx = reference.getContext("2d")!;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(el.parentElement!.querySelector("img")!, 0, 0, size, size);
        const start = Math.ceil(size * 0.6);
        const expected = ctx.getImageData(0, start, size, size - start).data;
        const actual = el.getContext("2d")!.getImageData(0, start, size, size - start).data;
        return expected.every((value, i) => Math.abs(actual[i] - value) <= 1);
      });
    expect(await bodyMatchesImage()).toBe(true);
    const initial = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
    await page.mouse.move(1, 1);
    await expect
      .poll(() =>
        canvas.evaluate((el: HTMLCanvasElement, pose) => el.toDataURL() !== pose, initial),
      )
      .toBe(true);
    expect(await bodyMatchesImage()).toBe(true);
    const frame = await canvas.boundingBox();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(image).toBeVisible();
    expect(await image.boundingBox()).toEqual(frame);
  });
});

test("jumping past the end of an article clears the outline from the footer", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The outline only floats on wide screens");
  await page.setViewportSize({ width: 1440, height: 920 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/blog/2026-12-22-review-is-no-longer-the-bottleneck/fr/");
  await page.evaluate(() => document.fonts.ready);
  const rail = page.locator(".post-toc__rail");
  await expect(rail).toBeVisible();
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await expect(page.locator(".site-footer")).toBeInViewport();
  await expect(rail).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(rail).toBeVisible();
});

test("the finished print fits above the copyright with motion reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/blog/");
  const scene = page.locator("[data-footer-scene]");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveClass(/is-awake/);
  const clipped = await scene.evaluate((element) => {
    const frame = element.getBoundingClientRect();
    const subjects = [
      ".footer-scene__disc",
      ".footer-scene__pagoda",
      ".footer-scene__boat",
      ".footer-scene__seal",
    ];
    return subjects.filter((selector) => {
      const box = element.querySelector(selector)?.getBoundingClientRect();
      return (
        !box ||
        !box.width ||
        box.left < frame.left ||
        box.right > frame.right ||
        box.top < frame.top ||
        box.bottom > frame.bottom
      );
    });
  });
  expect(clipped).toEqual([]);
  expect(await scene.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  const boat = await scene.locator(".footer-scene__boat").boundingBox();
  const credit = await page.locator(".site-footer__copyright").boundingBox();
  expect(boat!.y + boat!.height).toBeLessThan(credit!.y);
});

test("the birds flap independently and the animation stops offscreen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/blog/");
  const scene = page.locator("[data-footer-scene]");
  const voyage = scene.locator(".footer-scene__voyage");
  const wings = scene.locator(".footer-scene__wing");
  await scene.scrollIntoViewIfNeeded();
  await expect(voyage).toHaveCSS("animation-play-state", "running");
  await expect(wings.first()).toHaveCSS("animation-play-state", "running");
  const delays = await wings.evaluateAll((elements) =>
    elements.map((wing) => getComputedStyle(wing).animationDelay),
  );
  expect(new Set(delays).size).toBeGreaterThan(1);
  const firstPose = await wings.first().evaluate((wing) => getComputedStyle(wing).transform);
  await expect(wings.first()).not.toHaveCSS("transform", firstPose);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(voyage).toHaveCSS("animation-play-state", "paused");
  await expect(wings.first()).toHaveCSS("animation-play-state", "paused");
});
