/* Table of contents for long articles: marks the section being read (aria-current plus a rose
   tick that slides to it) and lets the rail go once the article has ended.

   Nothing runs per scroll frame. An IntersectionObserver watches the band above a reading line in
   the upper part of the viewport; each time a heading enters or leaves it (or a scroll ends), the
   current section is re-derived from the heading positions, which is the only layout read. */

// Where reading happens: a heading above this line has been entered
const READING_LINE = 0.3;

// Headings are in document order. Read only the positions on the search path,
// keeping them live when images load or a reader changes the font size.
export const currentSection = (count: number, line: number, topAt: (i: number) => number) => {
  let low = 0;
  let high = count;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (topAt(middle) <= line) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low - 1;
};

const placeTick = (nav: Element, link: HTMLElement | undefined) => {
  const tick = nav.querySelector<HTMLElement>(".post-toc__tick");
  if (!tick) {
    return;
  }
  if (!link || link.offsetParent === null) {
    tick.removeAttribute("data-visible");
    return;
  }
  // Centred on the link's first line, so a wrapped title keeps its tick at the start
  const lineHeight = Number.parseFloat(getComputedStyle(link).lineHeight) || link.offsetHeight;
  tick.style.transform = `translateY(${link.offsetTop + lineHeight / 2}px)`;
  tick.dataset.visible = "";
};

export const initPostToc = (signal: AbortSignal) => {
  const tocs = [...document.querySelectorAll<HTMLElement>("[data-post-toc]")];
  if (tocs.length === 0) {
    return;
  }
  const slugs = new Set<string>();
  const outlines = tocs.map((toc) => {
    const links = new Map<string, HTMLElement>();
    for (const link of toc.querySelectorAll<HTMLElement>("[data-toc-slug]")) {
      const slug = link.dataset.tocSlug;
      if (slug) {
        slugs.add(slug);
        links.set(slug, link);
      }
    }
    return { toc, links };
  });
  const headings = [...slugs]
    .map((slug) => document.getElementById(slug))
    .filter((heading): heading is HTMLElement => heading !== null);
  if (headings.length === 0) {
    return;
  }

  let active: string | undefined;
  const render = () => {
    for (const { toc, links } of outlines) {
      const link = active ? links.get(active) : undefined;
      link?.setAttribute("aria-current", "location");
      placeTick(toc, link);
    }
  };

  const update = () => {
    const line = globalThis.innerHeight * READING_LINE;
    const index = currentSection(
      headings.length,
      line,
      (i) => headings[i].getBoundingClientRect().top,
    );
    const next = index === -1 ? undefined : headings[index]?.id;
    if (next !== active) {
      if (active) {
        for (const { links } of outlines) {
          links.get(active)?.removeAttribute("aria-current");
        }
      }
      active = next;
      render();
    }
  };

  // Headings report when they enter or leave the band above the reading line; a jump (a TOC link,
  // a hash, Home/End) can land without any heading changing state, so the end of every scroll
  // re-checks once as well
  const lineObserver = new IntersectionObserver(update, {
    rootMargin: `0px 0px -${100 - READING_LINE * 100}% 0px`,
  });
  for (const heading of headings) {
    lineObserver.observe(heading);
  }
  globalThis.addEventListener("scrollend", update, { passive: true, signal });

  // A jump to the footer can skip the share row entirely. Observe both so
  // the rail also clears on End and returns on Home, without a scroll handler.
  const rail = document.querySelector<HTMLElement>(".post-toc--rail");
  const end = document.querySelector(".post-page__share-bottom");
  let endObserver: IntersectionObserver | undefined;
  if (rail && end) {
    endObserver = new IntersectionObserver(() => {
      rail.toggleAttribute("data-ended", end.getBoundingClientRect().top < globalThis.innerHeight);
    });
    endObserver.observe(end);
    const footer = document.querySelector(".site-footer");
    if (footer) endObserver.observe(footer);
  }

  // The disclosure's links have no layout until it opens; the rail's until the breakpoint flips
  for (const toc of tocs) {
    toc.addEventListener("toggle", render, { signal });
  }
  globalThis.matchMedia("(width >= 90rem)").addEventListener("change", render, { signal });

  signal.addEventListener("abort", () => {
    lineObserver.disconnect();
    endObserver?.disconnect();
  });
  update();
};
