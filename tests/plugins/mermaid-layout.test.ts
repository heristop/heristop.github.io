import type { Element, Root } from "hast";
import { describe, expect, it } from "vitest";
import { mermaidLayout, verticalFlowchart } from "../../src/plugins/mermaid-layout";
import { revealVariant } from "../../src/plugins/scroll-reveal";

describe("verticalFlowchart", () => {
  it.each(["flowchart LR", "graph RL"])("turns %s downward without rewriting labels", (header) => {
    const body = '\n accTitle: How it works\n A["LR"] --> B\n B -->|retry| A';
    expect(verticalFlowchart(header + body)).toBe(header.split(" ")[0] + " TD" + body);
  });

  it("stacks parallel outputs without changing their visible arrows", () => {
    const source = "flowchart TD\n A --> X\n A --> Y\n A --> Z";
    expect(verticalFlowchart(source + "\n    %% mobile-stack: X Y Z")).toBe(
      source + "\nX ~~~ Y ~~~ Z",
    );
  });

  it.each(["flowchart TD", "flowchart TB", "sequenceDiagram", "pie"])(
    "keeps a single %s",
    (header) => {
      expect(verticalFlowchart(header + "\n A --> B")).toBeUndefined();
    },
  );

  it("shares the reveal across layouts and preserves the desktop source", () => {
    const source = "flowchart LR\n A --> B";
    const pre: Element = {
      type: "element",
      tagName: "pre",
      properties: {},
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [{ type: "text", value: source }],
        },
      ],
    };
    const tree: Root = { type: "root", children: [pre] };
    const transform = mermaidLayout.call(undefined as never) as (tree: Root) => void;
    transform(tree);
    const pair = tree.children[0] as Element;
    expect(pair.children).toHaveLength(2);
    expect(pair.children[0]).toBe(pre);
    expect(pair.children[1]).toMatchObject({
      properties: { className: ["mermaid"] },
      children: [{ type: "text", value: "flowchart TD\n A --> B" }],
    });
    expect(revealVariant(pair)).toBe("settle");
  });
});
