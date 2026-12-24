// 2D side of the 3D path: draws pre-rendered plates (engine3d/render3d.mjs) as a scene.
// Captions, transitions, event accents and lookdev stacks from engine/ still apply on top.
import fs from 'node:fs';
import { Image } from '@napi-rs/canvas';
import { ROOT } from '../engine/lib/paths.mjs';

const cache = new Map(); // path → Image (small LRU)
function img(p) {
  if (cache.has(p)) return cache.get(p);
  const im = new Image(); im.src = fs.readFileSync(p);
  cache.set(p, im);
  if (cache.size > 6) cache.delete(cache.keys().next().value);
  return im;
}

export function plateScene(slug, shotId, opts = {}) {
  const base = `${ROOT}/reels/${slug}/renders/plates`;
  const PX = opts.pixel ?? 0; // pixel3d: one low-res PNG set, drawn nearest-neighbour at every scale
  const counts = {}, lists = {}, exts = {};
  const dirFor = (scale, id) => {
    const order = PX ? ['pixel'] : scale > 0.75 ? ['final', 'preview'] : ['preview', 'final'];
    // complete plates beat partial (keyframe-proof) plates at either scale
    const found = order.map((m) => `${base}/${m}/${id}`).filter((d) => fs.existsSync(`${d}/manifest.json`))
      .map((d) => ({ d, man: JSON.parse(fs.readFileSync(`${d}/manifest.json`, 'utf8')) }));
    const hit = found.find((x) => !x.man.partial) ?? found[0];
    if (hit) { counts[hit.d] ??= hit.man.frames; exts[hit.d] ??= hit.man.ext ?? 'jpg'; return hit.d; }
    throw new Error(`no 3D plates for ${id}: run node engine3d/render3d.mjs ${slug}${!PX && scale > 0.75 ? ' --final' : ''}`);
  };
  // 3D shots: the engineer animates each event's visual in scenes3d at its timeline frame; bind it here (api.hit)
  let evs = null;
  const shotEvents = (id) => {
    evs ??= (() => { try { return JSON.parse(fs.readFileSync(`${ROOT}/reels/${slug}/timeline.json`, 'utf8')).events ?? []; } catch { return []; } })();
    return evs.filter((e) => e.shot === id);
  };
  return function render(ctx, f, api) {
    if (api.since && api.hit) for (const e of shotEvents(api.shot?.id ?? shotId)) if (api.since(e.id) === 0) api.hit(e.id);
    const d = dirFor(api.scale, api.shot?.id ?? shotId); // one scene file may serve several shots
    const i = Math.max(0, Math.min(counts[d] - 1, Math.round(f)));
    const ext = exts[d];
    let p = `${d}/${String(i).padStart(5, '0')}.${ext}`;
    if (!fs.existsSync(p)) { // partial plates (keyframe proof): nearest rendered frame
      lists[d] ??= fs.readdirSync(d).filter((x) => x.endsWith('.' + ext)).map((x) => parseInt(x, 10));
      const near = lists[d].reduce((b, x) => (Math.abs(x - i) < Math.abs(b - i) ? x : b), lists[d][0]);
      p = `${d}/${String(near).padStart(5, '0')}.${ext}`;
    }
    const sm = ctx.imageSmoothingEnabled; if (PX) ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img(p), 0, 0, api.W, api.H);
    ctx.imageSmoothingEnabled = sm;
  };
}
