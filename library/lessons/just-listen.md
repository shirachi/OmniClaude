# just-listen (voxel-chibi story short, shipped 2026-12-01)
James 1:19 couple skit on the Fjällbacka set. Lucas and Hannah in the lineup cast style, with Satan as the doubter and the Scholar quoting the verse. 70 s, 18 shots, 22 VO lines on Gemini 2.5 Pro TTS (3.8-flash was out of daily quota).

Scores: QA pass 1 7.53 → pass 2 8.05 → one more fix round (unscored) → the user said "export final".

What cost passes, and where each fix now lives:
1. Engineers framed faces under the captions. The engineer brief still listed the old 1330–1560 band; phrase-yellow sits at y 1240 (≈1170–1320). → engineer-work-split, vo-placement-captions
2. Shared sad and hurt faces drew tears long before the peak. → style-voxel-chibi (lessons list)
3. 4 f dissolves between two framings of the same subject showed doubles (faces f97, signs f1364). → transition-selection, playbook section 5
4. Weak hook: the camera only drifted and the cast filled about 33% of the frame. → style-voxel-chibi
5. Night café: bloom haze made Lucas small and the "?" pale. → style-voxel-chibi
6. A whisper puff covered Satan's face on the key frame. → style-voxel-chibi
7. captions-words merged lines across speaker changes. → vo-placement-captions
8. vo_deess cut a final "s" ("texts"), and vo_verify failed. → gemini-tts-voices
9. 3.8-flash-tts allows 100 requests per model per day, and the take-folder re-record needs a fit check. → gemini-tts-voices
10. A caption-over-face defect sat unconfirmed for a pass because QA judged it at tile size. → qa-picture-pass

What worked:
- The per-reel `"castStyle":"lineup"` flag kept older reels pixel-identical.
- Opening shot B on shot A's end camera fixed the dissolve doubles.
- Revision batches went to 2 parallel Fable engineers, each owning 2 shots, with one recheck strip from the preview.
