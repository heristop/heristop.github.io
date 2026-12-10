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

- LeClap runs with `npx -y @leclap/cli@^0.10.0 <command>`, so it stays out of the app's dependencies (nothing to
  install, nothing in `package.json`). It needs an FFmpeg with `libwebp` on `PATH` for the poster (the text is HTML,
  so no `drawtext`): `npx -y @leclap/cli@^0.10.0 diagnose` says what yours can do.
- Playwright is already a dev dependency, and `leclap capture` loads it from the project: `pnpm exec playwright
  install chromium` once. Flows never import LeClap: they receive the `cursor` from `leclap capture`.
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

When the flow is only "reach the change", let LeClap record it: write `evidence/flow.mjs`, whose default export is
`async ({ page, cursor, viewport, baseUrl }) => { … }` (it calls `page.goto('/')` itself and moves or clicks only
through `cursor`), then `npx -y @leclap/cli@^0.10.0 capture before|after --flow evidence/flow.mjs
--base-url http://127.0.0.1:<port> --cursor --content .github/pr-media/<pr-slug>/content.json --raw-dir build/evidence/<pr-slug>` (`--highlight SEL`,
`--redact SEL,SEL` and `--focus zoom|spotlight` fill the rects). It records every viewport of `leclap.config.json`, so
the content file lists them all (for a single viewport, point `--config` at a file holding only that one). A
walkthrough has one side: record it as `before`.

A flow that also needs measured step times, trims or focus regions measures them itself and writes them to a JSON
file beside the raw captures (`build/evidence/<pr-slug>/<viewport>.timing.json`); copy the numbers into the content
file. The models to copy are
[`.github/pr-media/leclap-evidence/flow.mjs`](../../../.github/pr-media/leclap-evidence/flow.mjs) (walkthrough on both
viewports) and [`samples/flow-compare.mjs`](../../../.github/pr-media/leclap-evidence/samples/flow-compare.mjs)
(compare; `THEME=light|dark` picks the side's theme). Each carries its exact `npx -y @leclap/cli@^0.10.0 capture …`
command in its header. Not the Playwright MCP, which throttles to about 2 fps.

- **Record the pointer.** Playwright never paints the mouse. Move and click only through the `cursor`
  that `leclap capture` hands the flow: `await cursor.move(x, y, { steps: 12 })`, `await cursor.click(locator)`. Glide to what
  the frames show, hover what has a hover, click what reacts, never a dead spot. Use few, long moves: the render
  smooths the path, and many short ones over text flicker between the I-beam and the arrow.
- **Measure, don't guess.** Highlights and step `focus` regions come from `locator.boundingBox()` (capture pixels, scale 1 at
  these sizes), clamped to the viewport (`inside(rect, size)` in the sample flows).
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
`"$schema": "https://unpkg.com/@leclap/cli@0.10.0/schemas/evidence.content.schema.json"` for autocompletion.

```bash
npx -y @leclap/cli@^0.10.0 validate evidence --content .github/pr-media/<pr-slug>/content.json
npx -y @leclap/cli@^0.10.0 render evidence --content .github/pr-media/<pr-slug>/content.json \
  --poster --qc --pr-block github -o build/evidence/<pr-slug>/zazen-code-<pr>-evidence.mp4
```

- A finding names the key by its path. Copy that is too long is refused: shorten it, never widen the box.
- Fix every cursor error (`cursor_track_unreadable`, `cursor_track_size_mismatch`) before rendering.
- `--qc` fails the run on a bad length, audio or colour tags. Aim for 15–40 s and under 10 MB.
- Look at a contact sheet before keeping a render, and watch it once at full speed:
  `ffmpeg -i <mp4> -vf fps=1,scale=480:-2,tile=6x4 build/evidence/sheet.png`. Check the captions are whole, no
  frame is blank, the after side is the branch, and the cursor glides and clicks where the page reacts.

## 4. Store and attach

- Commit under `.github/pr-media/<pr-slug>/`: `flow.mjs`, `content.json`, the `.mp4` and its `.webp` poster, so the
  evidence can be regenerated. Raw captures stay in `build/`.
- **The inline player is mandatory.** Only a `https://github.com/user-attachments/assets/<id>` URL alone on its line
  plays in a description; links to the mp4 download it instead. There is no API for these uploads: push the mp4,
  open the PR in a logged-in browser and run the
  script that `npx -y @leclap/cli@^0.10.0 attach github --script` prints there,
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
- [ ] `validate` is clean; the render passed `--qc`, is under 10 MB and was watched on a contact sheet.
- [ ] `flow.mjs`, `content.json`, mp4 and poster are in `.github/pr-media/<pr-slug>/`.
- [ ] The video plays inline in the saved description.
