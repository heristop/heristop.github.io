import type { APIRoute } from "astro";
import type { DiagramMetadata } from "../../plugins/mermaid-picture";
import styles from "../../styles/diagram.scss?inline";
import { getArticleEditions } from "../../utils/posts";

export async function getStaticPaths() {
  const diagrams = new Map<string, string>();
  for (const { original, translation } of await getArticleEditions()) {
    for (const post of [original, translation]) {
      const meta = post?.rendered?.metadata?.frontmatter as DiagramMetadata | undefined;
      for (const [id, markup] of Object.entries(meta?.mermaidAssets ?? {})) {
        diagrams.set(id, markup);
      }
    }
  }
  return Array.from(diagrams, ([id, markup]) => ({ params: { id }, props: { markup } }));
}

export const GET: APIRoute = ({ props }) => {
  const markup: string = props.markup;
  const svg = markup.replace(/<\/svg>$/, () => `<style>${styles}</style></svg>`);
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};
