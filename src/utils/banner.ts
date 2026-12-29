import { getImage } from "astro:assets";
import zazenBanner from "../assets/zazen.webp";
import { publicImage, type PublicImage } from "./public-image";

// The preload and picture must agree on both the candidates and the rendered width.
// Mirrors .site-header__banner, capped at 737px and gutter to gutter on phones.
export const BANNER_SIZES =
  "(min-width: 65em) 737px, (min-width: 48rem) calc(72.25vw - 0.9rem), calc(100vw - 3.25rem)";

export const bannerImage = async (image?: string): Promise<PublicImage> => {
  if (image) return publicImage(image);
  const painting = await getImage({
    src: zazenBanner,
    widths: [480, 640, 768, 1024, 1536],
    format: "webp",
    quality: 72,
  });
  return {
    src: "/images/zazen.png",
    width: zazenBanner.width,
    height: zazenBanner.height,
    srcset: painting.srcSet.attribute,
  };
};
