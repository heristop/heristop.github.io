import { getImage } from "astro:assets";
import type { todaysGarden } from "@zazencode/path-of-stones";

export const gardenSkyName = ({ time, season }: ReturnType<typeof todaysGarden>) =>
  `${time}${season === "summer" ? "" : `-${season}`}`;

// Share the same catalogue of paintings and the same 720px preview pipeline
// between the home card and the game's loading screen.
const skies = import.meta.glob<{ default: ImageMetadata }>(
  "../../packages/path-of-stones/assets/images/sanctuary-*.webp",
  { eager: true },
);

export const gardenSkyPreview = async (name: string, quality?: number) => {
  const painting = skies[`../../packages/path-of-stones/assets/images/sanctuary-${name}.webp`];
  if (!painting) return undefined;
  const image = await getImage({ src: painting.default, width: 720, format: "webp", quality });
  return image.src;
};
