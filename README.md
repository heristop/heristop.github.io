# Zazen Code

> Coding & AI notes, tutorials, and a quiet Path of Stones.

**Live site:** [heristop.github.io](https://heristop.github.io)

## About

Zazen Code is a personal blog started in 2014 by [Alexandre Mogère](https://github.com/heristop).
It gathers practical tips, tutorials, and the occasional experiment around
JavaScript, TypeScript, PHP, and frontend development — including a long-running
*Frontend Weekly Digest* series and notes on coding & AI.

## Features

- Long-form posts in MDX with KaTeX math and rose-pine syntax highlighting
- Mermaid diagrams rendered to SVG at build time with no client-side bundle
- Tags, RSS feed, and generated sitemap
- **Path of Stones** — a small meditative experience
- View transitions and a dark, focused reading theme

## Tech stack

Built with [Astro 7](https://astro.build), [React 19](https://react.dev), MDX,
and TypeScript. Hosted on [GitHub Pages](https://pages.github.com).

## Local development

```bash
git clone https://github.com/heristop/heristop.github.io.git
cd heristop.github.io
pnpm install
pnpm dev
```

See `package.json` for the full list of scripts (build, lint, tests, visual tests, image optimization).

## French articles

Add a Markdown file in `src/content/blog-fr/` with the same filename as its English
original in `src/content/blog/`. Translate the body, `title` and `description`, plus
`metaTitle` and `conclusion` if needed. Use `updatedDate` for the translation's
last meaningful edit. The original supplies its publication date, cover, tags
and publication status. Weekly digests stay in English.

Astro builds `/blog/<slug>/fr/`, lists it at `/blog/fr/` and adds reciprocal
language links to both editions. Search and RSS keep one entry per article.
The sitemap index at `/sitemap-index.xml` covers both languages automatically.

## Mermaid diagrams

Horizontal flowcharts get a top-down layout on narrow screens. A native
`<picture>` selects one of the two SVGs for the viewport. The browser only
requests the selected image, and diagrams with one layout stay inline.

To stack parallel outputs in an existing top-down flowchart, add a Mermaid
comment such as `%% mobile-stack: N W V` using the output node IDs. The desktop
layout and the visible connections stay unchanged.

## Workspace layout

- `packages/path-of-stones` — the private `heristop/zazen-garden` submodule: game, assets, activity snapshot, training tools and tests.
- `packages/ui` — icons and text animations shared by the game and site.
- `src` — the Astro site; `src/pages/path-of-stones.astro` hosts the game through its public package exports.

Packages are private and linked with `workspace:*`. Use Node 24 to match the GitHub Pages build and the pnpm version pinned in `package.json`. The minimum supported Node version is 22.23.4. Run `pnpm test` for all workspace test projects and `pnpm check:packages` for package type checks. The root development, build, game coverage, training, evaluation, art generation and snapshot commands remain available.

See the [game package guide](packages/path-of-stones/README.md) for commands, rendering, balance, daily GitHub refresh and offline training. The [shared UI guide](packages/ui/README.md) describes its exports.

## PR evidence videos

A pull request that changes what a visitor sees carries a short before/after video rendered with [LeClap](https://github.com/heristop/leclap). The house style (name, mark, colours, fonts, viewports, cursor) lives in `leclap.config.json`; each PR writes a content file and records its pages with `leclap capture`. LeClap runs with `npx`, so it stays out of the app's dependencies. The steps are in the [pr-evidence skill](.agents/skills/pr-evidence/SKILL.md):

```bash
npx -y @leclap/cli@0.10.1 validate evidence --content .github/pr-media/<pr-slug>/content.json
npx -y @leclap/cli@0.10.1 render evidence --content .github/pr-media/<pr-slug>/content.json --poster --qc -o build/evidence/<pr-slug>/evidence.mp4
```

## Author

**Alexandre Mogère** — [GitHub](https://github.com/heristop) · [LinkedIn](https://linkedin.com/in/heristop) · [Bluesky](https://bsky.app/profile/heristop.bsky.social)

If you enjoy the content, you can [buy me a coffee](https://buymeacoffee.com/heristop). ☕

## Private garden checkout

The site pins the garden to a commit in [heristop/zazen-garden](https://github.com/heristop/zazen-garden). GitHub access to that private repository is required. After cloning or pulling this site, initialize the pinned source before installing dependencies:

```sh
git submodule update --init --recursive
pnpm install --frozen-lockfile
pnpm dev
```

See [private garden deployment](docs/private-garden.md) for CI credentials and the release order.
