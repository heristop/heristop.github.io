import helpers from "./header-search-helpers";

interface BlogPost {
  body?: string;
  pubDate?: string | Date;
  slug: string;
  tags?: string[];
  title: string;
}

interface SearchElements {
  lastOpener: { current: HTMLElement | null };
  searchInput: HTMLInputElement;
  searchOverlay: HTMLElement;
  searchResults: HTMLElement;
  searchToggles: NodeListOf<Element>;
}

interface SearchKeyNavOptions {
  closeSearch: () => void;
  event: KeyboardEvent;
  openSearch: () => void;
  searchInput: HTMLInputElement;
  searchOverlay: HTMLElement;
  searchResults: HTMLElement;
}

interface BindSearchEventsOptions {
  closeSearch: () => void;
  elems: SearchElements;
  openSearch: () => void;
  performSearch: (query: string) => void;
  searchClose: HTMLButtonElement;
}

/* ── Data loading ── */

interface IndexedPost {
  post: BlogPost;
  fields: string[];
}

const loadBlogPosts = async (): Promise<IndexedPost[]> => {
  try {
    const response = await fetch("/api/search-posts.json");
    if (response.ok) {
      const text = await response.text();
      const parsed: unknown = JSON.parse(text);
      if (helpers.isBlogPostArray(parsed)) {
        return parsed.map((post) => ({
          post,
          fields: [post.title, post.body ?? "", ...(post.tags ?? [])].map((s) => s.toLowerCase()),
        }));
      }
    }
  } catch {
    /* Could not load */
  }
  return [];
};

/* ── Search logic ── */

const performSearchQuery = (
  query: string,
  blogPosts: IndexedPost[],
  searchResults: HTMLElement,
  searchStatus: HTMLElement,
): void => {
  if (!query.trim()) {
    helpers.showEmptyState(searchResults);
    searchStatus.textContent = "";
    return;
  }
  const lowerQuery = query.toLowerCase();
  const results: BlogPost[] = [];
  for (const { post, fields } of blogPosts) {
    if (fields.some((field) => field.includes(lowerQuery))) {
      results.push(post);
      if (results.length === helpers.MAX_SEARCH_RESULTS) break;
    }
  }
  searchStatus.textContent = helpers.describeSearchResults(results.length, query);
  if (results.length === 0) {
    helpers.renderNoResults(query, searchResults);
    return;
  }
  const listElement = document.createElement("ul");
  listElement.className = "search-results-content";
  // list-style: none drops list semantics in Safari; the explicit role keeps "list, N items"
  listElement.setAttribute("role", "list");
  listElement.setAttribute("aria-label", "Search results");
  for (const post of results) {
    listElement.append(helpers.createSearchResultItem(post));
  }
  searchResults.replaceChildren(listElement);
};

/* ── Search overlay ── */

// The on-screen keyboard shrinks the visual viewport, not the layout one (iOS Safari): track it
// so the results list ends above the keyboard instead of running underneath it
let releaseViewport: () => void = () => {};

const trackVisualViewport = (overlay: HTMLElement): (() => void) => {
  const viewport = globalThis.visualViewport;
  if (viewport === null || viewport === undefined) {
    return () => {};
  }
  const update = (): void => {
    overlay.style.setProperty("--search-viewport-height", `${Math.round(viewport.height)}px`);
  };
  update();
  viewport.addEventListener("resize", update);
  return () => {
    viewport.removeEventListener("resize", update);
    overlay.style.removeProperty("--search-viewport-height");
  };
};

const openSearchOverlay = (elems: SearchElements): void => {
  if (document.activeElement instanceof HTMLElement) {
    elems.lastOpener.current = document.activeElement;
  }
  elems.searchOverlay.setAttribute("aria-hidden", "false");
  elems.searchOverlay.removeAttribute("inert");
  elems.searchOverlay.classList.add("search-overlay--open");
  for (const toggleBtn of elems.searchToggles) {
    toggleBtn.setAttribute("aria-expanded", "true");
  }
  const inputWrapper = elems.searchOverlay.querySelector('[role="combobox"]');
  if (inputWrapper !== null) {
    inputWrapper.setAttribute("aria-expanded", "true");
  }
  for (const element of elems.searchOverlay.querySelectorAll('input, button, [tabindex="-1"]')) {
    element.removeAttribute("tabindex");
  }
  document.body.classList.add("search-open");
  releaseViewport();
  releaseViewport = trackVisualViewport(elems.searchOverlay);
  setTimeout(() => {
    elems.searchInput.focus();
  }, helpers.SEARCH_FOCUS_DELAY_MS);
};

const closeSearchOverlay = (elems: SearchElements): void => {
  if (
    document.activeElement instanceof HTMLElement &&
    elems.searchOverlay.contains(document.activeElement)
  ) {
    document.activeElement.blur();
  }
  elems.searchOverlay.setAttribute("aria-hidden", "true");
  elems.searchOverlay.setAttribute("inert", "");
  elems.searchOverlay.classList.remove("search-overlay--open");
  for (const toggleBtn of elems.searchToggles) {
    toggleBtn.setAttribute("aria-expanded", "false");
  }
  const inputWrapper = elems.searchOverlay.querySelector('[role="combobox"]');
  if (inputWrapper !== null) {
    inputWrapper.setAttribute("aria-expanded", "false");
  }
  for (const element of elems.searchOverlay.querySelectorAll("input, button, [tabindex]")) {
    element.setAttribute("tabindex", "-1");
  }
  document.body.classList.remove("search-open");
  releaseViewport();
  releaseViewport = () => {};
  elems.searchInput.value = "";
  helpers.showEmptyState(elems.searchResults);
  const status = elems.searchOverlay.querySelector("[role='status']");
  if (status !== null) {
    status.textContent = "";
  }
  const opener = elems.lastOpener.current;
  if (opener !== null && document.contains(opener)) {
    opener.focus();
  } else {
    const fallbackToggle = elems.searchToggles[0];
    if (fallbackToggle instanceof HTMLElement) {
      fallbackToggle.focus();
    }
  }
  elems.lastOpener.current = null;
};

/* ── Event binding ── */

const bindSearchEvents = (opts: BindSearchEventsOptions): void => {
  let searchTimeout: ReturnType<typeof setTimeout> = setTimeout(helpers.noopFn, 0);
  for (const toggleBtn of opts.elems.searchToggles) {
    toggleBtn.addEventListener("click", opts.openSearch);
  }
  opts.searchClose.addEventListener("click", opts.closeSearch);
  opts.elems.searchInput.addEventListener("input", (inputEvent) => {
    clearTimeout(searchTimeout);
    const { target } = inputEvent;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    const query = target.value;
    searchTimeout = setTimeout(() => {
      opts.performSearch(query);
    }, helpers.SEARCH_DEBOUNCE_MS);
  });
  const onKeyDown = (keyEvent: KeyboardEvent) => {
    const navOpts: SearchKeyNavOptions = {
      closeSearch: opts.closeSearch,
      event: keyEvent,
      openSearch: opts.openSearch,
      searchInput: opts.elems.searchInput,
      searchOverlay: opts.elems.searchOverlay,
      searchResults: opts.elems.searchResults,
    };
    helpers.handleSearchKeyNavigation(navOpts);
  };
  document.addEventListener("keydown", onKeyDown);
  // ClientRouter keeps the document alive across pages. Release the old index
  // and avoid accumulating a keyboard handler per visit.
  document.addEventListener(
    "astro:before-swap",
    () => {
      document.removeEventListener("keydown", onKeyDown);
      clearTimeout(searchTimeout);
      releaseViewport();
    },
    { once: true },
  );
  opts.elems.searchOverlay.addEventListener("click", (clickEvent) => {
    if (clickEvent.target === opts.elems.searchOverlay) {
      opts.closeSearch();
    }
  });
};

/* ── Main entry point ── */

const initializeSearch = (): void => {
  const searchToggleEls = document.querySelectorAll(".header__search-toggle");
  const searchOverlay = document.querySelector("#search-overlay");
  const searchInput = document.querySelector(".search-input");
  const searchClose = document.querySelector(".search-close");
  const searchResults = document.querySelector("#search-results");
  if (
    searchToggleEls.length === 0 ||
    !(searchOverlay instanceof HTMLElement) ||
    !(searchInput instanceof HTMLInputElement) ||
    !(searchClose instanceof HTMLButtonElement) ||
    !(searchResults instanceof HTMLElement)
  ) {
    return;
  }
  const elems: SearchElements = {
    lastOpener: { current: null },
    searchInput,
    searchOverlay,
    searchResults,
    searchToggles: searchToggleEls,
  };
  // A slow first download must still answer the latest query typed while it was in flight.
  let index: Promise<IndexedPost[]> | undefined;
  const getIndex = () => (index ??= loadBlogPosts());
  const searchStatus = helpers.ensureSearchStatus(searchOverlay);
  const openSearch = () => {
    openSearchOverlay(elems);
    void getIndex();
  };
  const closeSearch = () => {
    closeSearchOverlay(elems);
  };
  const performSearch = (query: string) => {
    void getIndex().then((posts) => {
      if (searchInput.value === query && searchOverlay.getAttribute("aria-hidden") === "false") {
        performSearchQuery(query, posts, searchResults, searchStatus);
      }
    });
  };
  bindSearchEvents({
    closeSearch,
    elems,
    openSearch,
    performSearch,
    searchClose,
  });
};

export default initializeSearch;
