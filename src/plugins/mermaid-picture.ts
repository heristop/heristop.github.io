import { createHash } from "node:crypto";
import type { RehypePlugin } from "@astrojs/markdown-remark";
import type { Element, Root } from "hast";
import { rehype } from "rehype";
import { SKIP, visit } from "unist-util-visit";

const serializer = rehype().data("settings", { space: "svg", closeSelfClosing: true });
// The article column is 34rem wide at this viewport, after its two gutters.
const narrowScreen = "screen and (width < 37.25rem)";

export interface DiagramMetadata {
  mermaidAssets?: Record<string, string>;
}

function describe(svg: Element, tag: string) {
  const child = svg.children.find((node) => node.type === "element" && node.tagName === tag);
  const text = child?.type === "element" && child.children[0];
  return text && text.type === "text" ? text.value : undefined;
}

function asset(svg: Element) {
  const [, , width, height] = String(svg.properties.viewBox)
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (!(width > 0 && height > 0)) throw new Error("Missing Mermaid viewBox");
  // An external image supplies its own intrinsic ratio. Sizing and framing belong to the page.
  const properties = { ...svg.properties };
  delete properties.width;
  delete properties.style;
  // Mermaid's editor stores a second, base64-encoded copy of the path coordinates.
  visit(svg, "element", (node) => {
    if (node.tagName === "path") delete node.properties.dataPoints;
  });
  const markup = serializer.stringify({ type: "root", children: [{ ...svg, properties }] });
  const id = createHash("sha256").update(markup).digest("hex").slice(0, 20);
  return { id, markup, url: `/diagrams/${id}.svg`, width, height };
}

// Store the sources in Astro's rendered metadata so cached articles can still emit
// their images after a clean dist build. The browser only sees the picture.
export const mermaidPicture: RehypePlugin = () => (tree: Root, file) => {
  visit(tree, "element", (node: Element) => {
    const classes = node.properties.className;
    if (!Array.isArray(classes) || !classes.includes("mermaid-responsive")) return;
    const [wide, narrow] = node.children;
    if (
      wide?.type !== "element" ||
      narrow?.type !== "element" ||
      wide.tagName !== "svg" ||
      narrow.tagName !== "svg"
    ) {
      throw new Error("Expected both Mermaid layouts");
    }
    const desktop = asset(wide);
    const mobile = asset(narrow);
    const astro = (file.data.astro ??= {});
    const meta: DiagramMetadata = (astro.frontmatter ??= {});
    const diagrams = (meta.mermaidAssets ??= {});
    diagrams[desktop.id] = desktop.markup;
    diagrams[mobile.id] = mobile.markup;

    node.tagName = "picture";
    node.properties.style = `--diagram-width:${desktop.width}px;--diagram-ratio:${desktop.width}/${desktop.height};--diagram-mobile-ratio:${mobile.width}/${mobile.height}`;
    node.children = [
      {
        type: "element",
        tagName: "source",
        properties: {
          media: narrowScreen,
          srcSet: mobile.url,
          width: Math.round(mobile.width),
          height: Math.round(mobile.height),
        },
        children: [],
      },
      {
        type: "element",
        tagName: "img",
        properties: {
          src: desktop.url,
          width: Math.round(desktop.width),
          height: Math.round(desktop.height),
          alt: describe(wide, "title") ?? wide.properties.ariaLabel,
          "aria-description": describe(wide, "desc"),
          loading: "lazy",
          decoding: "async",
        },
        children: [],
      },
    ];
    return SKIP;
  });
};
