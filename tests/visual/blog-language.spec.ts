import { expect, test } from "@playwright/test";

test("the archive and language switch preserve the selected article", async ({ page }) => {
  await page.goto("/blog/");
  await page.getByRole("link", { name: "En français", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/fr\/$/);
  const frenchArchive = page.locator(".blog-index");
  await expect(frenchArchive.locator('[data-kind="digest"]')).toHaveCount(0);
  const article = frenchArchive.locator("a.blog-index__row").first();
  await expect(article).toHaveAttribute("href", /\/fr\/$/);
  const path = (await article.getAttribute("href"))!;
  await article.click();
  await expect(page).toHaveURL(path);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await page.getByRole("link", { name: "Read in English" }).click();
  await expect(page).toHaveURL(path.slice(0, -3));
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("link", { name: "Lire en français" }).click();
  await expect(page).toHaveURL(path);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

test("weekly digests have no French edition", async ({ page }) => {
  await page.goto("/blog/2026-01-19-frontend-weekly-digest-3/");
  await expect(page.locator("main h1")).toContainText(/Weekly\s+Digest/);
  await expect(page.locator('[hreflang="fr"]')).toHaveCount(0);
});
