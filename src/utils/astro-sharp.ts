import { createRequire } from "node:module";
import type Sharp from "sharp";

// Use the sharp Astro's image service loads, not the root's: the root pins an older sharp for the
// garden's sprite pipeline, and two sharp copies in one process load two libvips builds whose
// duplicate classes broke Astro's /_image endpoint in dev ("MissingSharp").
const astroRequire = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
export const sharp = astroRequire("sharp") as typeof Sharp;
