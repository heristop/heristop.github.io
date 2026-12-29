import { expect, it, vi } from "vitest";
import { createPortraitRenderer } from "../../src/components/client/footer-portrait-renderer";

it("keeps the portrait transparent and preserves the body between head movements", () => {
  const canvas = document.createElement("canvas");
  const portrait = new Image();
  const context = {
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    clip: vi.fn(),
    drawImage: vi.fn(),
    rect: vi.fn(),
    restore: vi.fn(),
    save: vi.fn(),
    setTransform: vi.fn(),
  };
  const getContext = vi.fn(() => context);
  Object.defineProperty(canvas, "getContext", { value: getContext });
  const renderer = createPortraitRenderer(canvas, portrait);
  expect(getContext).toHaveBeenCalledWith("2d", { alpha: true });

  renderer.resize(160, 2);
  renderer.draw(0, 0);
  expect(context.drawImage).toHaveBeenNthCalledWith(1, portrait, 0, 0, 320, 320);
  const nape = context.clearRect.mock.calls.at(-1)![3];
  expect(nape).toBeGreaterThan(160);
  expect(nape).toBeLessThan(320);

  context.clearRect.mockClear();
  renderer.draw(1, -1);
  expect(context.clearRect).toHaveBeenCalledExactlyOnceWith(0, 0, 320, nape);
  expect(context.rect).toHaveBeenCalledWith(0, 0, 320, nape);
  expect(context.drawImage.mock.calls.every(([source]) => source === portrait)).toBe(true);

  renderer.resize(128, 2);
  renderer.draw(-1, 0);
  expect(context.drawImage).toHaveBeenCalledWith(portrait, 0, 0, 256, 256);
});
