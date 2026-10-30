---
name: ketchup-video
description: "Catch the user up like /ketchup, with a short subtitled video of slides for what happened and the waiting calls as text under it. Use for /ketchup-video."
compatibility: Requires an available local slide/video renderer and a supported media-delivery channel. No renderer, dependency installation or external publication is implied.
---

# Ketchup video

Follow [`/ketchup`](../ketchup/SKILL.md), but show what happened in a short subtitled video instead of its summary and visuals. The window starts at the last message the user wrote before `/ketchup-video`, not before an earlier catch-up. Local writing and rendering in an explicitly authorized scratch directory is the only exception to the read-only rule. Keep outputs outside installed skills and the product checkout. Do not start the product, change source, create a schedule, install tools, or upload files merely to make the video.

The reply contains ketchup's opening sentence, the video when the active channel supports it, one line naming work you can still do yourself, and all action items. Use consistent option names in the video and text. If a local renderer or media embedding is unavailable, state that gap. If rendering fails, state the failure and give the waiting calls in text. Never claim a video was delivered or checked when it was not.

## Slides

Use screenshots, recordings, diffs, and data the work produced. Do not use the chat's prose as a substitute for evidence. Before drawing, write the one sentence the user should leave with and one line per slide. Drop a slide that does not change what the user knows. Use at most ten slides, and fewer where possible. These planning notes stay out of the reply.

Each slide makes one point. Develop one connected picture across slides. Keep colors and shapes consistent. Show a system flow, a PR dependency chain, a before and after, or options side by side. Point at the change with arrows, highlights, or restrained motion. A slide is not a bullet list, status list, table, or disconnected boxes.

Keep text short and label the thing it names in plain words. Do not caption what the picture already shows or repeat a fact across slides or the text below.

Show what came of each requested item and whether it is done, running, failed, or not checked. Never show something done while it waits on the user. Include a bug found and fixed along the way. If a visible change lacks a screenshot, say so on its slide and describe the screen change. Draw only from observed facts. Never invent data or draw an uncaptured screen.

## Subtitles

Give each slide one short subtitle, about ten words, that states its point using only what that slide shows. Explain the picture rather than reciting labels. Put the subtitle in a separate strip below the slide. Keep the strip's height constant and empty except for the subtitle. Make the text readable at chat size without covering content.

## Render and verify

Use an existing authorized local renderer to produce one silent landscape video, such as MP4, with motion between slides. Make frames directly from the slides rather than screen recording. Burn each subtitle into every frame of that slide's hold. The slide fills the frame above its subtitle strip.

Count new words on each slide, including changed labels and the subtitle. The first slide adds all its words. Ignore words inside a captured screenshot. Hold the fully visible slide for at least one second per three new words. Transitions do not count toward the hold.

Inspect one rendered frame per slide at chat size. Verify readability and that subtitles cover nothing. Measure holds by matching the rendered frames to the intended slide, not a generic still-frame detector that includes fade tails. Compare each hold with its new-word count. Repair and re-render an unreadable slide before claiming completion.

Use supported delivery only within the user's request and the host's safety controls. A local render does not grant a public upload, wider file sharing, a new identity, or expanded permissions. Preserve the complete text decisions even when media delivery is unavailable.
