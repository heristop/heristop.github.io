// Post-build assertions. Runs as part of `pnpm build`, so it fails CI rather than shipping.
//
// Exists because of a real incident: rehype-mermaid renders diagrams by driving Playwright, and the
// CI runner had no browser binary. Mermaid threw, rehype-mermaid emitted the page with an EMPTY BODY,
// `astro build` exited 0, and a blank article went live. Nothing in the pipeline noticed — the page
// was 105 KB of header, nav and footer with the entire post missing.
//
// Both checks below are about that class of failure: output that is well-formed but hollow.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const blogSrc = join(root, "src/content/blog");

const frenchSrc = join(root, "src/content/blog-fr");
const failures = [];

if (!existsSync(dist)) {
  console.error("verify-build: dist/ is missing — did astro build run?");
  process.exit(1);
}

const slugOf = (file) => file.replace(/\.mdx?$/, "");
const sources = readdirSync(blogSrc).filter((f) => /\.mdx?$/.test(f));

// Mirrors isPublished in src/utils/post-visibility.ts: a draft, or a post dated after the build,
// must be absent from a production build rather than present.
const buildTime = new Date();
const frontmatterOf = (file) =>
  readFileSync(join(blogSrc, file), "utf8").split(/^---\s*$/m)[1] ?? "";
const isPublished = (file) => {
  const frontmatter = frontmatterOf(file);
  if (/^draft:\s*true\s*$/m.test(frontmatter)) return false;
  const date = frontmatter.match(/^pubDate:\s*["']?(\d{4}-\d{2}-\d{2}[^"'\s]*)["']?\s*$/m)?.[1];
  return !date || new Date(date) <= buildTime;
};
const posts = sources.filter(isPublished);

for (const file of sources.filter((f) => !isPublished(f))) {
  if (existsSync(join(dist, "blog", slugOf(file)))) {
    failures.push(`${slugOf(file)}: draft or scheduled post was built into dist/`);
  }
}

const translations = new Map(
  readdirSync(frenchSrc)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => [slugOf(file), file]),
);
// Validate the generated XML and its destinations before the Pages upload.
const origin = "https://heristop.github.io";
const readMap = (path, type) => {
  const xml = readFileSync(join(dist, path), "utf8");
  const { document } = new JSDOM(xml, { contentType: "application/xml" }).window;
  const root = document.documentElement;
  if (
    root.localName !== type ||
    root.namespaceURI !== "http://www.sitemaps.org/schemas/sitemap/0.9"
  ) {
    throw new Error(`Invalid ${type} in ${path}`);
  }
  return [...document.querySelectorAll("loc")].map((loc) => new URL(loc.textContent));
};
const sitemap = new Set();
for (const child of readMap("sitemap-index.xml", "sitemapindex")) {
  if (child.origin !== origin) throw new Error(`Unexpected sitemap host: ${child}`);
  for (const url of readMap(child.pathname, "urlset")) {
    const path = url.pathname;
    if (url.origin !== origin || sitemap.has(path) || !existsSync(join(dist, path, "index.html"))) {
      failures.push(`Invalid, missing or duplicate sitemap destination: ${url}`);
    }
    sitemap.add(path);
  }
}

// A srcset with a missing file gives a broken image, even with a valid fallback src.
// Check every generated cover once, including variants used only on tag pages.
const covers = new Set();
for (const path of sitemap) {
  const html = readFileSync(join(dist, path, "index.html"), "utf8");
  for (const [url] of html.matchAll(/\/covers\/[a-f0-9]+-\d+\.webp/g)) covers.add(url);
  const preload = html.match(/imagesrcset="([^"]+)"/)?.[1];
  if (preload && !html.includes(`<source srcset="${preload}"`)) {
    failures.push(`${path}: the preloaded banner does not match the picture`);
  }
  if (html.includes('class="katex"') && !html.includes("katex.min.")) {
    failures.push(`${path}: equations are missing their stylesheet`);
  }
}
for (const url of covers) {
  if (!existsSync(join(dist, url))) failures.push(`Missing responsive cover: ${url}`);
}

const checkLanguages = (html, english, french) => {
  const path = french ? english + "fr/" : english;
  const head = html.split("</head>")[0];
  if (
    !head.includes(`<html lang="${french ? "fr" : "en"}"`) ||
    !head.includes(`rel="canonical" href="${origin}${path}"`)
  ) {
    failures.push(`${path}: incorrect language or canonical`);
  }
  for (const lang of ["en", "fr", "x-default"]) {
    const href = origin + english + (lang === "fr" ? "fr/" : "");
    if (!head.includes(`hreflang="${lang}" href="${href}"`)) {
      failures.push(`${path}: missing alternate for ${lang}`);
    }
  }
};

const archive = readFileSync(join(dist, "blog/fr/index.html"), "utf8");
for (const thumb of JSDOM.fragment(archive).querySelectorAll("img.post-cover")) {
  if (thumb.src.startsWith("/images/") && (!thumb.srcset || !thumb.sizes || thumb.getAttribute("loading") !== "lazy")) {
    failures.push(`Archive thumbnail should be responsive and lazy: ${thumb.src}`);
  }
}
checkLanguages(archive, "/blog/", true);
checkLanguages(readFileSync(join(dist, "blog/index.html"), "utf8"), "/blog/", false);
const rows = [...archive.matchAll(/<a class="blog-index__row" href="([^"]+)"/g)].map((m) => m[1]);
if (!sitemap.has("/blog/fr/") || !sitemap.has("/blog/") || archive.includes('data-kind="digest"')) {
  failures.push("Missing blog archive in sitemap or unexpected French digest");
}
const originals = new Set(sources.map(slugOf));
for (const id of translations.keys()) {
  if (!originals.has(id)) failures.push(`${id}: French translation has no original`);
}

const verifyArticle = (file, french = false) => {
  const id = slugOf(file);
  const slug = french ? `${id}/fr` : id;
  const built = join(dist, "blog", slug, "index.html");
  if (!existsSync(built)) {
    failures.push(`${slug}: no built page at dist/blog/${slug}/index.html`);
    return;
  }

  const source = readFileSync(join(french ? frenchSrc : blogSrc, file), "utf8");
  const html = readFileSync(built, "utf8");
  if (/<video\b/i.test(html) !== html.includes('id="zen-video-icons"')) {
    failures.push(`${slug}: video player icons must be present exactly on pages with video`);
  }
  if (!sitemap.has(`/blog/${slug}/`)) failures.push(`${slug}: missing from sitemap`);
  if (french && !rows.includes(`/blog/${slug}/`))
    failures.push(`${slug}: missing from French archive`);

  // Only the touch pager should fetch ahead without a hover or a tap.
  const pager = html.match(/<nav class="post-page__pager"[\s\S]*?<\/nav>/)?.[0];
  if (pager) {
    const links = JSDOM.fragment(pager);
    const target = links.querySelector('a[rel="next"]') ?? links.querySelector('a[rel="prev"]');
    const ahead = links.querySelectorAll('a[data-astro-prefetch="viewport"]');
    if (ahead.length !== 1 || ahead[0] !== target || target.href.endsWith("/fr/") !== french) {
      failures.push(`${slug}: expected one adjacent article in the same language to prefetch`);
    }
  }

  const languageLink = html.match(/<a [^>]*class="post-page__language"[^>]*>/)?.[0];
  if (translations.has(id)) {
    const target = french ? `/blog/${id}/` : `/blog/${id}/fr/`;
    if (!languageLink?.includes(`href="${target}"`)) {
      failures.push(`${slug}: missing language switch to ${target}`);
    }
    checkLanguages(html, `/blog/${id}/`, french);
  } else if (
    languageLink ||
    html.includes('hreflang="fr"') ||
    existsSync(join(dist, "blog", id, "fr", "index.html"))
  ) {
    failures.push(`${slug}: unexpected French version`);
  }

  // A post whose prose vanished still renders chrome, so measure the article region, not the file.
  const body = html.split('id="main-content"')[1] ?? "";
  const text = body
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 400) {
    failures.push(`${slug}: article body is ${text.length} chars — looks empty`);
  }

  // A renderer failure can leave an empty article or only some of its diagrams.
  const expected = source.match(/^```mermaid\b/gm)?.length ?? 0;
  if (expected > 0) {
    const fragment = JSDOM.fragment(html);
    const diagrams = [...fragment.querySelectorAll('svg[id^="mermaid-"]')];
    const pairs = fragment.querySelectorAll("picture.mermaid-responsive");
    const count = diagrams.length + pairs.length;
    if (count !== expected) {
      failures.push(`${slug}: expected ${expected} diagrams, found ${count}`);
    }
    for (const pair of pairs) {
      const mobile = pair.querySelector("source[media]")?.getAttribute("srcset");
      const image = pair.querySelector("img");
      const desktop = image?.getAttribute("src");
      if (!mobile || !desktop || mobile === desktop || !image.alt.trim()) {
        failures.push(`${slug}: missing or duplicate Mermaid layout`);
        continue;
      }
      for (const url of [desktop, mobile]) {
        const path = join(dist, url);
        if (!/^\/diagrams\/[a-f0-9]+\.svg$/.test(url) || !existsSync(path)) {
          failures.push(`${slug}: missing diagram ${url}`);
          continue;
        }
        const xml = new JSDOM(readFileSync(path, "utf8"), { contentType: "image/svg+xml" });
        const svg = xml.window.document.documentElement;
        const description = svg.querySelector("desc")?.textContent;
        if (description && image.getAttribute("aria-description") !== description) {
          failures.push(`${slug}: missing or incorrect diagram description`);
        }
        diagrams.push(svg);
      }
    }
    for (const svg of diagrams) {
      const [, , width, height] = svg.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number) ?? [];
      const name = svg.getAttribute("aria-label")?.trim() || svg.querySelector("title")?.textContent.trim();
      if (!(width > 0 && height > 0) || svg.getAttribute("role") !== "img" || !name) {
        failures.push(`${slug}: ${svg.id} needs a positive viewBox and an accessible name`);
      }
    }
  }
};

let frenchCount = 0;
for (const file of posts) {
  verifyArticle(file);
  const translation = translations.get(slugOf(file));
  if (translation) {
    verifyArticle(translation, true);
    frenchCount++;
  }
}

if (rows.length !== frenchCount) failures.push("Unexpected entries in French archive");
if (failures.length > 0) {
  console.error(`verify-build: ${failures.length} problem(s)`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`verify-build: ${posts.length} posts and ${frenchCount} French translations OK`);
