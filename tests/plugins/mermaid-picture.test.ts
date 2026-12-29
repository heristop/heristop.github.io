import { rehype } from "rehype";
import { describe, expect, it } from "vitest";
import { mermaidA11y } from "../../src/plugins/mermaid-a11y";
import { mermaidPicture } from "../../src/plugins/mermaid-picture";
import { scrollReveal } from "../../src/plugins/scroll-reveal";

const render = (html: string) => {
  const file = rehype()
    .data("settings", { fragment: true })
    .use(mermaidA11y)
    .use(mermaidPicture)
    .use(scrollReveal)
    .processSync(html);
  const template = document.createElement("template");
  template.innerHTML = String(file);
  const assets: Record<string, string> = file.data.astro?.frontmatter?.mermaidAssets ?? {};
  return { content: template.content, assets };
};

const wide =
  '<svg id="mermaid-0" viewBox="0 0 640 240"><title>A &amp; B</title><desc>Test flow</desc><path data-points="copy" d="M0 0"/></svg>';
const narrow = '<svg id="mermaid-1" viewBox="0 0 200 440"></svg>';
const pair = (first: string) => `<div class="mermaid mermaid-responsive">${first}${narrow}</div>`;

describe("mermaidPicture", () => {
  it("ships a single named image with two external sources and a shared reveal", () => {
    const { content, assets } = render(pair(wide));
    expect(content.querySelector("svg")).toBeNull();
    expect(content.querySelectorAll("img")).toHaveLength(1);
    const picture = content.querySelector("picture")!;
    expect(picture.dataset.scrollReveal).toBe("settle");
    const source = picture.querySelector("source")!;
    const image = picture.querySelector("img")!;
    expect(source.media).toBe("screen and (width < 37.25rem)");
    expect([source.getAttribute("width"), source.getAttribute("height")]).toEqual(["200", "440"]);
    expect([image.width, image.height]).toEqual([640, 240]);
    expect(image.alt).toBe("A & B");
    expect(image.getAttribute("aria-description")).toBe("Test flow");
    expect(image.getAttribute("loading")).toBe("lazy");
    const urls = Object.fromEntries(
      Object.entries(assets).map(([id, svg]) => [`/diagrams/${id}.svg`, svg]),
    );
    expect(urls[source.srcset]).toContain("mermaid-1");
    const original = urls[image.getAttribute("src")!];
    expect(original).toContain("mermaid-0");
    expect(original).toContain('d="M0 0"');
    expect(original).not.toContain("data-points");
  });

  it("uses the generated label when the diagram has no title", () => {
    const { content } = render(
      pair('<svg id="mermaid-0" viewBox="0 0 640 240"><text class="nodeLabel">Start</text></svg>'),
    );
    expect(content.querySelector("img")?.alt).toBe("Diagram: Start");
  });

  it("leaves standalone diagrams inline", () => {
    const { content, assets } = render(wide);
    expect(content.querySelector("svg")?.id).toBe("mermaid-0");
    expect(assets).toEqual({});
  });

  it("fails the build if a layout or its dimensions are missing", () => {
    expect(() => render(pair(""))).toThrow("Expected both Mermaid layouts");
    expect(() => render(pair("<svg></svg>"))).toThrow("Missing Mermaid viewBox");
  });
});
