import { getCollection } from "astro:content";
import { isDigest } from "./blog-index";
import { isPublished } from "./post-visibility";

// The single gate for every place that lists or builds posts. A production build drops drafts and
// posts dated in the future (relative to the build); dev keeps them so the author can preview.
const getPublishedPosts = async (includeUnpublished: boolean = !import.meta.env.PROD) => {
  const now = new Date();
  return getCollection("blog", (post) => includeUnpublished || isPublished(post.data, now));
};

export { getPublishedPosts };

// Pair translations only after publication filtering. Keep each edition's own title and
// description alongside the original publication date, cover and tags.
export const getArticleEditions = async () => {
  const posts = await getPublishedPosts();
  const translations = new Map((await getCollection("blogFr")).map((entry) => [entry.id, entry]));
  return posts
    .toSorted((a, b) => (b.data.pubDate?.valueOf() ?? 0) - (a.data.pubDate?.valueOf() ?? 0))
    .map((original) => {
      const translation = isDigest(original) ? undefined : translations.get(original.id);
      const french = translation && {
        id: `${original.id}/fr`,
        data: {
          ...original.data,
          ...translation.data,
          metaTitle: translation.data.metaTitle,
          conclusion: translation.data.conclusion,
          updatedDate: translation.data.updatedDate,
        },
      };
      return { original, translation, french };
    });
};
