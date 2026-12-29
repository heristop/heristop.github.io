import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { imageMetadata } from "astro/assets/utils";

export const FOOTER_PORTRAIT = "/images/footer-portrait/portrait-transparent.webp";

interface CoverVariant {
  name: string;
  width: number;
}

export interface PublicImage {
  src: string;
  width?: number;
  height?: number;
  variants?: CoverVariant[];
  srcset?: string;
}

// Shared by the static endpoint, article headers and thumbnails. Hash the source once per
// build so a replaced cover gets new URLs and translations share the same cached files.
const images = new Map<string, Promise<PublicImage>>();

const read = async (src: string): Promise<PublicImage> => {
  if (!src.startsWith("/") || src.startsWith("//")) {
    return { src };
  }
  try {
    const bytes = await readFile(join(process.cwd(), "public", src));
    const { width, height, format } = await imageMetadata(bytes, src);
    if (!["png", "jpg", "jpeg", "webp", "avif"].includes(format)) {
      return { src, width, height };
    }
    const id = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
    const widths = [144, 288, 480, 640, 768, 1024].filter((w) => w < width);
    widths.push(Math.min(width, 1536));
    const variants = widths.map((w) => ({ name: `${id}-${w}`, width: w }));
    const srcset = variants.map((v) => `/covers/${v.name}.webp ${v.width}w`).join(", ");
    return { src, width, height, variants, srcset };
  } catch {
    return { src };
  }
};

export const publicImage = (src: string): Promise<PublicImage> => {
  const cached = images.get(src) ?? read(src);
  images.set(src, cached);
  return cached;
};
