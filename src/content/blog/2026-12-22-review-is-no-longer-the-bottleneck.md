---
title: "Review Is No Longer the Bottleneck. Where Did It Go?"
metaTitle: "Code Review Is No Longer the Bottleneck. What Is?"
description: "28 merge requests in one day, and a diff that never says what moved on the screen. What before-and-after evidence videos solved, and where the wait went next."
image: "/images/posts/2026-12-22-review-is-no-longer-the-bottleneck/clappy-episode-3-v2.webp"
bannerPosition: "50% 80%"
pubDate: "2026-12-22"
tags: ["ai-agents", "code-review", "leclap", "carrefour", "opinion"]
conclusion: "A before-and-after video tells me in a few seconds what a change did to the screen, so review no longer sets the pace. On my project, the queue has moved to the CI. Deciding what to build, writing it down clearly and getting an organisation to agree on it still take the time they take."
---

In September I wrote that [human review becomes the bottleneck](/blog/2026-09-06-every-failure-here-exits-zero/) when agents build in parallel, and that a short before-and-after video was closing part of the gap. This is the sequel. Review no longer sets the pace. Something else does, and a video is of little help there.

## Twenty-eight merge requests in one day

The project was the supermarket till rewrite from the September article: a like-for-like migration of a legacy application, and my first project driven entirely by agents. My record on it is 28 merge requests opened in a single day, 27 of them merged. For half of them, I did not even know about the tickets the agents had picked up. And when the project started, there was not a single end-to-end test to tell me what had moved on the screen. The reviewer was me, and so was the person merging. Automatic merging came later, with reviewer and orchestrator agents, once we were sure of our harness.

A diff is a poor witness for this kind of work. In a migration most of the code is new, because that is the point, so the amount of red and green says little about the risk. My question was about the screen: does it still behave as it did, and where it differs, did someone ask for that? To get the answer from a diff, I have to run both versions in my head.

That is what the evidence videos are for. The screen before and the screen after, side by side, frozen on what changed. In a few seconds I know what moved, and which merge request deserves my reading time first.

## What an evidence video holds

The tool has an unlikely past. It started as a template engine for mobile: you filmed with your phone, and the video was compiled on the phone, dressed in motion design. I have since open-sourced the engine as LeClap, and extended it into [LeClap Evidence](https://leclap.dev/evidence).

The clip opens on a card with the ticket and a one-line summary. Then the two versions play the same flow next to each other, and the picture freezes on the change, with a ring around the area and a short caption if you give it one. Desktop and phone can follow each other in the same clip. The documentation suggests aiming for 15 to 40 seconds in total.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 48rem;">
    <a href="https://leclap.dev/evidence">
      <img src="/images/posts/2026-12-22-review-is-no-longer-the-bottleneck/leclap-evidence-freeze.webp" alt="A frame from an evidence video, frozen on the change. On the left, before: a product page on a phone, where only the cart counter in the header is ringed. On the right, after: the cart fills the screen, with a ring around it and its checkout button." width="960" height="540" class="img-large img-rounded" style="width: 100%; height: auto;" loading="lazy" />
    </a>
    <figcaption class="img-caption">The freeze, on LeClap's demo shop. The clips themselves play on <a href="https://leclap.dev/evidence">leclap.dev/evidence</a>.</figcaption>
  </figure>
</div>

Producing one takes three steps, and the agent runs them as part of its work:

1. **Record.** A script plays the flow in the browser, once on the merge base and once on the branch. `leclap capture` does this from a Playwright flow.
2. **Render.** A JSON file names the ticket and the two recordings, and `leclap render evidence --content content.json -o out/evidence.mp4` turns them into the video.
3. **Attach.** On GitLab, `leclap attach gitlab out/evidence.mp4` uploads the file and prints the Markdown that plays it inside the merge request.

The JSON is short. This is the minimal example from the [documentation](https://github.com/heristop/leclap/blob/main/docs/evidence-video.md):

```json
{
  "ticket": "SHOP-482",
  "summary": "Add to cart is now a button that opens the cart",
  "viewports": [
    {
      "name": "desktop",
      "sides": [
        {
          "capture": "raw/before.webm",
          "pane": { "title": "A link nobody sees" }
        },
        {
          "capture": "raw/after.webm",
          "pane": { "title": "One obvious button" }
        }
      ]
    }
  ]
}
```

The project's look (name, logo, fonts, colours) sits in a second file, `leclap.config.json`, written once per repository. The captures are ordinary video files, so a mobile app or a terminal can be filmed as well as a web page. No image is generated anywhere: what plays in the two panes is the application.

## The evidence should not improvise

In October I argued that [the more probabilistic code production becomes, the more deterministic its environment needs to be](/blog/2026-10-12-deterministic-engineering/). The evidence is part of that environment. An agent already writes the code and the summary that praises it. I would rather not let it direct the film too.

So the rendering step leaves nothing to interpretation. The same JSON, the same recordings and the same FFmpeg build give the same file, byte for byte. With `--manifest`, LeClap writes down the digests of what went in and what came out, and `leclap verify --rerender` can render it again and compare. No model is called along the way. A misspelled key or a text too long for its box is refused before the render starts.

For a reviewer, the benefit is mundane. Every clip is built the same way, so I know where to look, and an odd frame comes from the application or its recording, never from an editing decision.

The recording itself is less obedient. An application that shows the time or live data will not play the same way twice, and no template can fix that. The flow has to start from the same state and the same data on both sides, and that part is on us.

## What a screenshot misses

The clip I published in September showed a toast on the checkout. Its countdown bar read like a loader, and the fix removed it. A screenshot proves that the bar is gone. It cannot tell you whether the toast still closes by itself. The video shows it closing after eight seconds.

Animations are the extreme case. Take a still of a broken one and a still of the corrected one, and good luck finding the fix.

A bug fix is shown the same way: the bug on the left, the correction on the right, the same clicks on both sides. In the film below, a menu refuses to open a second time. A screenshot of a closed menu would not have told you much.

We use it at Carrefour on several projects, from the website to the till.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 28rem;">
    <video controls playsinline preload="metadata" width="864" height="1080" aria-label="The LeClap Evidence film: before-and-after videos of a web page, a new screen explained step by step, a performance fix, a mobile layout, a menu bug, a terminal and a till with its customer display"
      poster="/images/posts/2026-12-22-review-is-no-longer-the-bottleneck/leclap-evidence-poster.webp"
      style="width: 100%; height: auto; border-radius: 0.5rem; border: 2px solid var(--border-image);">
      <source src="/videos/2026-12-22-review-is-no-longer-the-bottleneck/leclap-evidence.mp4" type="video/mp4" />
      Your browser does not support the video tag.
    </video>
    <figcaption class="img-caption">
      The LeClap Evidence film, 54 seconds: web pages, a phone, a terminal, a bug, and a till with its customer display. Captions are burned in, so it also works on mute.
    </figcaption>
  </figure>
</div>

## What the video does not prove

It is mainly worth it for frontend work, where the change shows on a screen. An API contract, a database migration or a batch job leaves very little to film, and there the tests and the diff keep the job to themselves.

Even on the frontend, it shows one flow, with one set of data. The agent chose both, so what it did not film matters as much as what it did.

It also mixes two kinds of information. The footage comes from the application, while the titles and captions come from whoever wrote the JSON, usually the agent. When the caption says "fixed" and the pane says otherwise, I believe the pane.

A reproducible render only guarantees that the video has not changed. It says nothing about the quality of the code behind it, and it is not a regression test either: if someone breaks the same screen next month, last month's video will not turn red. The end-to-end tests that were missing on day one still had to be written.

So, is code review dead? No. Few teams are anywhere near giving it up, and I still read code. I just open it knowing what it did to the screen.

## Where the bottleneck went

The video shortens one queue, the one where changes wait for somebody to understand what they do. It did not do it alone: on the till, reviewer agents now take part, and merging is automatic. The work simply waits somewhere else.

**The CI.** On that project I can name the stops. First it was review. Then it was QA validation, and we automated that part too. Now it is the CI: the agents write, review and validate, and then they queue for a pipeline like everybody else.

The other places I have in mind come before the code.

**The spec.** A like-for-like migration is generous on this point: when in doubt, the old application has the answer. An ordinary feature has a ticket. If the ticket is ambiguous, the agent picks an interpretation, and I receive a well-framed recording of the wrong feature. As I wrote in October, waiting until review to discover a disagreement about the approach means redoing work that is already finished. That conversation has to happen before the agent starts, and it runs at the speed of people talking.

**Deciding what to build.** Half of the merge requests of that record day came from tickets I did not know about. Some had been written by the product owner, some by the team, and some by the agents themselves. A video can tell me what such a change does to the screen. It cannot tell me who decided it was worth doing, and finding that out during the review is a little late.

In February I [shipped a feature from my phone in the middle of a photo exhibition](/blog/2026-02-26-shipped-feature-while-visiting-expo/), one I would probably never have taken the time to write by hand. Effort used to do some of the sorting for us. Now somebody has to say no, and the evidence video is no ally there: it makes a useless feature look finished.

**The organisation.** What blocks is sometimes the organisation and not the technology. When a change depends on several teams or on a centralised approval, reviewing it faster means it reaches the next waiting room earlier. I have no JSON template for that.

The question I suggested in October still seems the right one to me: "Where is this team's bottleneck, on this project, today?" In September, my answer was review. Today it is the CI. If yours is still review, and your changes show on a screen, before-and-after videos are a cheap thing to try. Just expect to have to ask the question again afterwards.

---

LeClap is open source under the MIT licence. The clips, the template and the agent workflow are on [leclap.dev/evidence](https://leclap.dev/evidence).
