---
name: render-verify-cheap
description: The zero-token verification ladder — what to render, at what size, and when — so checking work costs CPU time, not Claude credits.
---
# Cheap verification ladder
Rendering costs 0 Claude tokens. Tokens are spent only when an agent READS an image or a log. Render freely and look sparingly.

| step | command | cost | when |
|---|---|---|---|
| 1 | `node tools/lint-timeline.mjs <slug>` | 0 | every timeline edit |
| 2 | `node engine/render.mjs <slug> --frames a,b,c` | 0 | engineer self-test |
| 3 | `node tools/sheet.mjs <slug> --frames … --out <unique>` | 1 image read | ≤3 per engineer pass |
| 4 | `node engine/render.mjs <slug> --preview` | 0 (~50 ms/frame, 88 s ≈ 2–3 min CPU) | after S4 and after revisions |
| 5 | `node tools/tier0.mjs <slug>` | 0 | after every preview |
| 6 | `node tools/sheet.mjs <slug> --contact --hook --strips` | 0 to make, ≤8 reads in QA | S5 |
| 7 | `node engine/export.mjs <slug>` | 0 (~160 ms/frame at 1080p) | only after QA/review passes |

Rules:
- Read only the last lines of logs (`tail -n 15`), never full logs.
- The segment cache re-renders only changed 90-frame segments, so fixes cost only their own segments.
- Never export at 1080p to "see" something. The preview and sheets are the same pixels at half size.
- Run renders longer than 2 min as background jobs and wait for the notification.
- Ad-hoc strips from a preview: `ffmpeg -i renders/preview.mp4 -vf "select='eq(n\,A)+eq(n\,B)',scale=270:-1,tile=8x1" -fps_mode passthrough -frames:v 1 out.jpg`. On this machine `drawtext` segfaults (fontconfig) and `-vsync` is not recognised, so use label-free tiles and `-fps_mode`.
