# wasnt-plan-b, im-fine, call-no-father (voxel-chibi story shorts, exported 2026-12-11)
Three reels made in parallel from one script batch, using only characters and sets the user already had. 62.5 s, 62.7 s and 70.2 s.

Scores: QA pass 1 8.1 / 7.9 / 8.1, pass 2 8.45 / 8.1 / 8.4 (a few small fixes came after). The user: "they look great", with one change: the music was too loud, so 30% lower. They exported without a second fix round.

What the user changed, now the default:
1. Music 30% quieter: `music_lufs` -23 became -26.2 (measured -3 dB in the pauses). Second time they asked for this (2026-12-09, 2026-12-11). -> mix-and-loudness, sound-composer

What cost fix rounds, and where each fix now lives:
2. Heads, faces and sign words cut by the frame edge in mid-move; bodies without heads. The biggest group of serious defects. -> style-voxel-chibi, engineer-work-split
3. 4-frame dissolves between framings of the same people doubled their faces. just-listen had already taught this, but the style skill and playbook still named dissolve as the default, so it came back about 15 times. Both defaults now say cut. -> style-voxel-chibi, playbook section 5
4. The voice named something before it was on screen ("Jesus", "clock"). -> style-voxel-chibi
5. The picture jumped 5-20 px where a camera move ended: life.mjs reset its drift in one frame. Fixed in the shared code; leftover drift eases out over 45 f.
6. Jim, arms out in front of a cross, looked crucified; it came back three times, once because of a fix. -> style-voxel-chibi
7. Moving a cut left acting keys outside the shortened shot. Run lint-timeline, lint-emotion and lint-chibi-motion after any timeline edit.
8. Two engineers each fixed their own side of a join and it still popped: check the breath (`sq`, `headDy`) as well as the camera and the pose.
9. Phone previews must be under 30 MiB. The raw preview is 35-42 MiB: re-encode at about 2.6 Mbps before SendUserFile.
10. vo-words heard "James119" for "James one nineteen" and "fodder" for "Father". A PASS still allows one wrong word per line, so read the `heard` text.
11. The final check caught a freeze (f1793-1805) that the preview check missed: an insert close-up needs its own slow push.

What worked:
- One script checkpoint and one key frame sheet per reel, then no more questions until the previews.
- Fix agents each owned 4 to 9 shots with temp-file prefixes; none collided.
- A usage limit cut six agents off mid-fix. Their edits were on disk, and one message each resumed them.
