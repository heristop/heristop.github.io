import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articleText = z.object({
  conclusion: z.string().optional(),
  description: z.string(),
  metaTitle: z.string().optional(),
  title: z.string(),
});

// The original supplies publication status, publication date, cover and tags.
// The translation can change independently and has its own modification date.
const blogFr = defineCollection({
  loader: glob({ base: "./src/content/blog-fr", pattern: "**/*.{md,mdx}" }),
  schema: articleText.extend({ updatedDate: z.coerce.date().optional() }),
});

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
  schema: articleText.extend({
    // Kept out of production builds (with any post dated in the future); visible in dev
    draft: z.boolean().optional(),
    image: z.string().optional(),
    // CSS object-position for the post's banner crop (e.g. "50% 20%"), when its subject is off-centre
    bannerPosition: z.string().optional(),
    pubDate: z.coerce.date().optional(),
    tags: z.array(z.string()).optional().default([]),
    updatedDate: z.coerce.date().optional(),
  }),
});

export const collections = { blog, blogFr };
