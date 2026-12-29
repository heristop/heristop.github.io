import type { RehypePlugin } from "@astrojs/markdown-remark";
import type { Element, Root } from "hast";
import { SKIP, visit } from "unist-util-visit";

// Invisible Mermaid links set rank without drawing arrows between independent outputs.
const stackHint = /^[ \t]*%%[ \t]+mobile-stack:[ \t]+([\w-]+(?:[ \t]+[\w-]+)+)[ \t]*$/m;

export function verticalFlowchart(source: string): string | undefined {
  const declaration = /^(\s*(?:flowchart|graph)[ \t]+)(LR|RL|TD|TB)\b/;
  const direction = source.match(declaration)?.[2];
  if (!direction) return;
  const stack = source.match(stackHint)?.[1];
  if (!stack && (direction === "TD" || direction === "TB")) return;

  const vertical = source.replace(declaration, "$1TD");
  return stack ? vertical.replace(stackHint, stack.split(/[ \t]+/).join(" ~~~ ")) : vertical;
}

// Render both layouts in the same Mermaid batch, giving each SVG unique IDs.
// Narrow diagrams and non-flowcharts keep a single rendering.
export const mermaidLayout: RehypePlugin = () => (tree: Root) => {
  visit(tree, "element", (pre: Element, index, parent) => {
    if (pre.tagName !== "pre" || index === undefined || !parent) return;
    const code = pre.children[0];
    if (code?.type !== "element" || code.tagName !== "code") return;
    const classes = code.properties.className;
    if (!Array.isArray(classes) || !classes.includes("language-mermaid")) return;
    const text = code.children[0];
    if (text?.type !== "text" || code.children.length !== 1) return;
    const vertical = verticalFlowchart(text.value);
    if (!vertical) return;

    const mobile: Element = {
      type: "element",
      tagName: "pre",
      properties: { className: ["mermaid"] },
      children: [{ type: "text", value: vertical }],
    };
    parent.children[index] = {
      type: "element",
      tagName: "div",
      properties: { className: ["mermaid", "mermaid-responsive"] },
      children: [pre, mobile],
    };
    return SKIP;
  });
};
