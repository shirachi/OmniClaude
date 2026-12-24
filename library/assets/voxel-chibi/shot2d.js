// voxel-chibi 2D shot (browser, engine3d): the voxel town + one baked card per actor, driven by one perf module.
// Scene files are written by tools/chibi-bake.mjs:
//   import * as P from '../perf/s1.mjs';
//   export const { setup, update } = shot2d(P, '/reels/<slug>/renders/sprites/s1', ['hero', 'doubter']);
// Perf exports (see acting.mjs and skill style-voxel-chibi):
//   one actor:     CHAR (default 'scholar'), pose(f), cam(f)
//   several:       ACTORS = { id: 'castName', ... }, poses(f) -> { id: pose }, cam(f)
//   pose extras:   pos [x,y,z] ground point, y jump height (m), size (world scale, 1 = normal), hidden (true = not drawn)
//   optional:      MOOD = 'night' | mood(f) -> name or moodMix(...)   time of day / weather (acting.mjs MOODS)
//                  extras(S, W) -> (f, poses, cam) => void           props and lights in the world (props.js)
//                  townT(f)                                           town time, default frozen at 0
//                  SET = 'fjallbacka', SPOT = 'quay' | spot(f)        second set (set-fjallbacka.js): stage-local coords, moods = world clock
import { buildTown } from './set.js';
import { billboard } from './chibi3d.js';
import { MOODS } from './acting.mjs';
const PATIO = [23.0, -0.8, -5.9], HOME = { fjallbacka: [0, -0.8, 0] };   // default ground point per set (Fjällbacka: the spot centre, acting.mjs HERE)
const get = async (d) => { try { const r = await fetch(`${d}/manifest.json`, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };
async function card(S, W, dir) {
  const lo = await get(dir), hi = await get(`${dir}_hi`);
  if (!lo && !hi) throw new Error(`no baked sprites in ${dir}: run node tools/chibi-bake.mjs <slug>`);
  // newest bake wins; among bakes of the same perf, the 1.5x set is used for 1080x1920 renders
  const newest = [lo, hi].filter(Boolean).sort((a, b) => (b.at ?? 0) - (a.at ?? 0))[0].src, L = lo?.src === newest ? lo : null, Hh = hi?.src === newest ? hi : null;
  const useHi = Hh && (!L || (S.H >= 1500 && (!Hh.partial || L.partial)));
  return billboard(S, W.stage, { dir: useHi ? `${dir}_hi` : dir });
}
export function shot2d(P, dir, actors) {
  const legacy = !actors;                                   // old scene files: shot2d(P, '<...>/<shot>/<char>')
  const ids = legacy ? [null] : actors;
  return {
    async setup(S) {
      const fj = P.SET === 'fjallbacka', len = (S.shot?.end ?? 150) - (S.shot?.start ?? 0) + 15;
      const spots = fj ? [...new Set(Array.from({ length: len }, (_, f) => (P.spot ? P.spot(f) : P.SPOT) ?? null))] : [];
      const M0 = P.mood ? P.mood(0) : P.MOOD, W = fj ? await (await import('./set-fjallbacka.js')).buildFjallbacka(S, { spots, hour: (typeof M0 === 'string' ? MOODS[M0] : M0)?.hour }) : await buildTown(S), cards = {};
      for (const id of ids) cards[id ?? '_'] = await card(S, W, legacy ? dir : `${dir}/${id}`);
      return { W, cards, extra: P.extras ? await P.extras(S, W) : null, exp0: S.renderer.toneMappingExposure };
    },
    update(S, t, st, f) {
      const c = P.cam(f), all = P.ACTORS && P.poses ? P.poses(f) : null, fj = !!st.W.fj, home = HOME[P.SET] ?? PATIO;
      if (fj) {   // Fjällbacka: props first (their lights get scaled), then the world clock and camera, then the cards in that light
        const m = P.mood ? P.mood(f) : P.MOOD;
        if (st.extra) st.extra(f, all ?? P.pose(f), c);
        st.W.frame(P.townT ? P.townT(f) : f / (S.fps || 30), c, { spot: P.spot ? P.spot(f) : P.SPOT, mood: typeof m === 'string' ? MOODS[m] : m });
      }
      for (const id of ids) {
        const p = (all ? all[id] : P.pose(f)) ?? { hidden: true }, pos = p.pos ?? home, ch = st.cards[id ?? '_'];
        ch.group.visible = !p.hidden; if (p.hidden) continue;
        ch.group.position.set(pos[0], pos[1] + (p.y ?? 0), pos[2]); ch.group.scale.setScalar(p.size ?? 1);
        ch.light = fj ? st.W.cardLight : null; ch.set({ f }, c.pos);
      }
      if (fj) return;
      if (st.extra) st.extra(f, all ?? P.pose(f), c);
      st.W.frame(P.townT ? P.townT(f) : 0, c);
      const m = P.mood ? P.mood(f) : P.MOOD, M = typeof m === 'string' ? MOODS[m] : m;
      if (M) { const u = S.grade.uniforms; u.uGain.value.set(M.gain); u.uLift.value.set(M.lift); u.uSat.value = M.sat; u.uVig.value = M.vig; S.renderer.toneMappingExposure = st.exp0 * M.exposure; }
    },
  };
}
