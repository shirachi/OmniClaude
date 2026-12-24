// voxel-chibi RETIME LAYER (2026-12-13): lets a perf file written against one VO take play on a re-recorded take without edits.
// tools/perf-retime.mjs writes reels/<slug>/perf/_retime.json: per shot, pairs [newLocalFrame, authoredLocalFrame] matched on the
// same spoken words in both takes. withRetime() maps every frame the bake or the browser asks for through that piecewise-linear
// warp before the perf sees it, so acting and camera keys stay on their words. Applied by tools/chibi-bake.mjs and by the
// generated scenes3d/<shot>.js (inside the life layer). No pairs = the perf module unchanged.

export function warpOf(pairs) {
  if (!pairs || pairs.length < 2) return null;
  return (f) => {
    if (f <= pairs[0][0]) return pairs[0][1] + (f - pairs[0][0]);
    for (let i = 1; i < pairs.length; i++) {
      const [n1, o1] = pairs[i];
      if (f <= n1) { const [n0, o0] = pairs[i - 1]; return n1 === n0 ? o1 : o0 + ((f - n0) * (o1 - o0)) / (n1 - n0); }
    }
    const [nL, oL] = pairs[pairs.length - 1]; return oL + (f - nL);
  };
}

export function withRetime(P, pairs) {
  const w = warpOf(pairs);
  if (!w) return P;
  const out = { ...P };
  if (typeof P.cam === 'function') out.cam = (f) => P.cam(w(f));
  if (typeof P.pose === 'function') out.pose = (f) => P.pose(w(f));
  if (typeof P.poses === 'function') out.poses = (f) => P.poses(w(f));
  if (typeof P.extras === 'function') out.extras = async (...a) => { const g = await P.extras(...a); return typeof g === 'function' ? (f, ...r) => g(w(f), ...r) : g; };
  return out;
}
