import { join } from "node:path";
import type { APIRoute } from "astro";
import { sharp } from "../../utils/astro-sharp";
import { getPublishedPosts } from "../../utils/posts";
import { FOOTER_PORTRAIT, publicImage } from "../../utils/public-image";

// Public originals keep their stable social / RSS URLs. Only generate derivatives once,
// even for a cover reused by multiple posts.
export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  const sources = new Set(posts.flatMap(({ data }) => (data.image ? [data.image] : [])));
  sources.add(FOOTER_PORTRAIT);
  const images = await Promise.all([...sources].map(publicImage));
  const paths = new Map<string, { src: string; width: number }>();
  for (const { src, variants } of images) {
    for (const { name, width } of variants ?? []) {
      paths.set(name, { src, width });
    }
  }
  return [...paths].map(([name, props]) => ({ params: { name }, props }));
}

export const GET: APIRoute = async ({ props: { src, width } }) => {
  const buffer = await sharp(join(process.cwd(), "public", src))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
  return new Response(new Uint8Array(buffer), { headers: { "Content-Type": "image/webp" } });
};
