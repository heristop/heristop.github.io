import { afterEach, beforeEach, expect, it, vi } from "vitest";
import initializeSearch from "../../../src/components/client/header-search";

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = `
    <button class="header__search-toggle"></button>
    <div id="search-overlay" aria-hidden="true">
      <input class="search-input" />
      <button class="search-close"></button>
      <div id="search-results"></div>
    </div>`;
  initializeSearch();
});

afterEach(() => {
  document.dispatchEvent(new Event("astro:before-swap"));
  document.body.replaceChildren();
  document.body.classList.remove("search-open");
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const click = (selector: string) => document.querySelector<HTMLButtonElement>(selector)?.click();
const type = (query: string) => {
  const input = document.querySelector<HTMLInputElement>(".search-input")!;
  input.value = query;
  input.dispatchEvent(new Event("input"));
};

it("uses the latest query when the index arrives and reuses it on reopening", async () => {
  const response = Promise.withResolvers<Response>();
  const fetchIndex = vi.fn(() => response.promise);
  vi.stubGlobal("fetch", fetchIndex);
  click(".header__search-toggle");
  type("older");
  await vi.advanceTimersByTimeAsync(200);
  type("nEWeR");
  await vi.advanceTimersByTimeAsync(200);
  response.resolve(Response.json([
    { title: "Older", slug: "old" },
    { title: "Current", slug: "current", tags: ["Newer"] },
  ]));
  await vi.advanceTimersByTimeAsync(0);
  expect(document.querySelector(".search-result-title")?.textContent).toBe("Current");
  click(".search-close");
  click(".header__search-toggle");
  expect(fetchIndex).toHaveBeenCalledTimes(1);
});

it("does not fetch an index for each previous page when using the shortcut", () => {
  const fetchIndex = vi.fn(async () => Response.json([]));
  vi.stubGlobal("fetch", fetchIndex);
  document.dispatchEvent(new Event("astro:before-swap"));
  initializeSearch();
  expect(fetchIndex).not.toHaveBeenCalled();
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
  expect(fetchIndex).toHaveBeenCalledTimes(1);
});
