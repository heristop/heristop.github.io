import { describe, expect, it, vi } from "vitest";
import { currentSection } from "../../../src/components/client/post-toc";

describe("currentSection", () => {
  it("finds the last heading at or above the reading line", () => {
    const tops = [10, 30, 30, 60];
    const topAt = (i: number) => tops[i];
    expect(currentSection(0, 0, topAt)).toBe(-1);
    expect(currentSection(tops.length, 9, topAt)).toBe(-1);
    expect(currentSection(tops.length, 30, topAt)).toBe(2);
    expect(currentSection(tops.length, 85, topAt)).toBe(3);
  });

  it("measures at most eleven positions for 1024 headings", () => {
    const topAt = vi.fn((i: number) => i * 100);
    expect(currentSection(1024, 83125, topAt)).toBe(831);
    expect(topAt.mock.calls.length).toBeLessThanOrEqual(11);
  });
});
