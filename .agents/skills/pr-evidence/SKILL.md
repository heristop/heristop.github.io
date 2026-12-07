---
name: pr-evidence
description: Use when opening or updating a pull request that changes what a visitor sees on the site (pages, components, styles, the garden page). Its description carries a before/after evidence video rendered with LeClap from the root leclap.config.json. Covers what to capture with Playwright, the pointer track, compare or walkthrough, validation, the render and how to attach it.
---

# PR evidence for visible changes

A pull request that changes what a visitor sees ships with a short evidence video in its description, rendered by
[LeClap](https://github.com/heristop/leclap) (`@leclap/cli`). It is not a raw screen recording and never a GIF. The
house style (name, mark, paper and plum colours, Comfortaa, viewports, cursor) is the root
[`leclap.config.json`](../../../leclap.config.json); each PR only writes a content file. Every key and its default:
[evidence-video.md](https://github.com/heristop/leclap/blob/main/docs/evidence-video.md).

Trigger, against the base branch:

```bash
git diff --name-only origin/master...HEAD | grep -E '^(src|public|packages/ui)/' && echo "evidence required"
```

A change with no visible effect (tests, types, CI, content typos) says so in one line instead:
`No visible change: <why>`.

## Tools

- `npx @leclap/cli@0.8.0` (pin the version; no install needed). It needs an FFmpeg with `drawtext` and `libwebp`
  on `PATH`: `npx @leclap/cli@0.8.0 diagnose` says what yours can do (Homebrew's FFmpeg has no `drawtext`).
- Playwright is already a dev dependency: `pnpm exec playwright install chromium` once.
- The fonts come from `node_modules/@fontsource/*`, so run `pnpm install` first.
- Run every command from the repository root: the CLI finds `leclap.config.json` there, reads the mark from
  `public/` (`assets`), and only accepts captures inside the project. Raw captures and scratch renders go in the
  git-ignored `build/`.

## 1. Decide what to prove

- **Before** is the merge base (`git merge-base origin/master HEAD`), **after** is the branch. Same page, state,
  theme and viewport on both sides, or the comparison proves nothing.
- **Compare** (the default) when the page existed before: two sides, before then after, a `freeze.at` on the change
  and a `highlight` around it on the after side.
- **Walkthrough** (`"mode": "walkthrough"`, one side, up to four `steps` of `{ at, text, focus }`) when there is
  nothing to compare: a new page or section, motion a side by side cannot show, an interaction such as a menu.
- Add a `synthesis` (`{ title?, points }`, one to three points) when the change is not obvious from the frames.
- Viewports are `desktop` (1280×720) and `phone` (390×844, `"orientation": "portrait"` in the content). Record each at
  exactly that size: a capture of another size is refused (`capture_size_mismatch`).
- Light is the default theme; shoot the night garden too when the change touches colours.

## 2. Capture

Serve each side yourself, on a free port, in its own worktree. Never stop a server you did not start.

```bash
git worktree add ../zazen-base "$(git merge-base origin/master HEAD)"
(cd ../zazen-base && git submodule update --init --recursive && pnpm install --frozen-lockfile)
(cd ../zazen-base && pnpm exec astro dev --host 127.0.0.1 --port 4392) &   # before
pnpm exec astro dev --host 127.0.0.1 --port 4391 &                          # after
```

`astro dev` is fine for most changes; use `pnpm build && pnpm preview` when the change depends on the build
(Mermaid, images, view transitions).

Write the flow as `.github/pr-media/<pr-slug>/record.mjs`, a standalone Playwright script (not the Playwright MCP,
which throttles to about 2 fps). [`scripts/evidence/record-page.mjs`](../../../scripts/evidence/record-page.mjs) does
the plumbing: `recordPage(browser, { url, size, out, name, flow })` opens a context recording at `size`, hands the
flow a `cursor`, and writes `<out>/<name>.webm` and `<out>/<name>.cursor.json`. The model to copy is
[`.github/pr-media/leclap-evidence/record.mjs`](../../../.github/pr-media/leclap-evidence/record.mjs): it reads the sizes
from `leclap.config.json`, records each viewport, and writes the trims, step times, focus regions and track paths
into the `content.json` beside it.

- **Record the pointer.** Playwright never paints the mouse. Move and click only through the recorder
  ([`scripts/evidence/capture-cursor.mjs`](../../../scripts/evidence/capture-cursor.mjs), copied from LeClap's
  `examples/evidence-ci`): `await cursor.move(x, y, { steps: 12 })`, `await cursor.click(locator)`. Glide to what
  the frames show, hover what has a hover, click what reacts, never a dead spot. Use few, long moves: the render
  smooths the path, and many short ones over text flicker between the I-beam and the arrow.
- **Measure, don't guess.** Highlights and step `focus` regions come from `box(locator)` (capture pixels, scale 1 at
  these sizes), clamped with `inside(rect, size)`.
- **Visible element.** The header has two instances of some controls (static header and sticky bar); use
  `locator(':visible').first()`.
- **Redact anything private** (an email, a token, a name that is not public) as `viewports[].sides[].redact` rects,
  and check the rendered frames.
- Compare sides: record both through the same flow and set each side's `trim` so both reach the change at the same
  second; `freeze.at` is that second.

## 3. Content, validate, render

`.github/pr-media/<pr-slug>/content.json` holds `ticket` (the PR number, 32 characters max), `summary` (one line, 90
max), `viewports[]` and an optional `synthesis`. Paths are relative to the content file and must point into
`build/`. Start it with
`"$schema": "https://unpkg.com/@leclap/cli@0.8.0/schemas/evidence.content.schema.json"` for autocompletion.

```bash
npx @leclap/cli@0.8.0 validate evidence --content .github/pr-media/<pr-slug>/content.json
npx @leclap/cli@0.8.0 render evidence --content .github/pr-media/<pr-slug>/content.json \
  --poster --qc --pr-block github -o build/evidence/<pr-slug>/zazen-code-<pr>-evidence.mp4
```

- A finding names the key by its path. Copy that is too long is refused: shorten it, never widen the box.
- Fix every cursor error (`cursor_track_unreadable`, `cursor_track_size_mismatch`) before rendering.
- `--qc` fails the run on a bad length, audio or colour tags. Aim for 15–40 s and under 10 MB.
- Look at a contact sheet before keeping a render, and watch it once at full speed:
  `ffmpeg -i <mp4> -vf fps=1,scale=480:-2,tile=6x4 build/evidence/sheet.png`. Check the captions are whole, no
  frame is blank, the after side is the branch, and the cursor glides and clicks where the page reacts.

## 4. Store and attach

- Commit under `.github/pr-media/<pr-slug>/`: `record.mjs`, `content.json`, the `.mp4` and its `.webp` poster, so the
  evidence can be regenerated. Raw captures stay in `build/`.
- **The inline player is mandatory.** Only a `https://github.com/user-attachments/assets/<id>` URL alone on its line
  plays in a description; links to the mp4 download it instead. There is no API for these uploads: push the mp4,
  open the PR in a logged-in browser and run LeClap's
  [`attach-github.js`](https://github.com/heristop/leclap/blob/main/examples/evidence-ci/attach-github.js) there,
  `await attachVideo('<raw.githubusercontent.com URL of the mp4, pinned to the full commit SHA>')`. It returns the
  URL without posting a comment.
- Until the player is attached, the fallback is the poster linked to the committed mp4, both pinned to the full SHA:
  `[![Evidence video](https://raw.githubusercontent.com/heristop/heristop.github.io/<sha>/.github/pr-media/<pr-slug>/<name>.webp)](https://raw.githubusercontent.com/heristop/heristop.github.io/<sha>/.github/pr-media/<pr-slug>/<name>.mp4)`.

## 5. Description shape

Open with the reason (the defect or what was missing), then the video, then the change and anything a reviewer must
know. No AI attribution in the description or the commits.

## Checklist

- [ ] Visible change → evidence (or one "No visible change" line).
- [ ] Before from the merge base, after from the branch, same state; desktop and phone.
- [ ] Each capture has its pointer track; each walkthrough step has a `focus`.
- [ ] `leclap validate` is clean; the render passed `--qc`, is under 10 MB and was watched on a contact sheet.
- [ ] `record.mjs`, `content.json`, mp4 and poster are in `.github/pr-media/<pr-slug>/`.
- [ ] The video plays inline in the saved description.
