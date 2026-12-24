// voxel-chibi set: the golden-hour voxel town (built for heavens-declare, copied to ./town) as a reusable 3D world.
// Browser module (engine3d). Usage in reels/<slug>/scenes3d/<shot>.js:
//   import { buildTown } from '/library/assets/voxel-chibi/set.js';
//   const W = await buildTown(S);            // W.stage = THREE.Group in metres (add characters/props here), W.G = town plan
//   W.frame(t, { pos:[x,y,z], look:[x,y,z], fov:38, roll:0 });   // once per frame, instead of S.camKeys
// Town plan (metres, +y up, street/floor y = -1, sidewalk y = -0.8): street A z -15..-7, coffee shop x 13..22.5 z -1..2.4 with patio
// tables at z -3.3, park x -74..24 z -71..-17. Sun: azimuth 215 deg, elevation 9 deg (golden hour), fixed.
import * as TR from './town/_traj.js';
import { createScale } from './town/_scale.js';
import * as TOWN from './town/_town.js';
export const G = TOWN.G;
export async function buildTown(S) {
  const THREE = S.THREE;
  S.look('space', { sunElev: TR.SUN_EL, sunAz: 90 - TR.SUN_AZ, sun: '#fff1d6', sunI: 2.4, hemiSky: '#aab4c8', hemiGround: '#3a3f4a', hemiI: 2.2, fog: null, bloom: [0.25, 0.5, 0.9], exposure: 1, grade: { vignette: 0.18, dither: 0, sat: 1.05, contrast: 1, pixel_grain: 0 } });
  S.sunDir.set(...TR.SUN_DIR); S.focus([0, 0, 0]);
  const SC = createScale(S), town = await TOWN.build(S, SC, TR);
  const stage = SC.layer('town.stage', { size: 2000, small: [1e-9, 1e-8] });
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function camRec(t, { pos, look, fov = 40, roll = 0 }) {
    const fwd = norm([look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]]); let right = norm(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const r2 = right.map((v, i) => v * c + up[i] * s), u2 = up.map((v, i) => v * c - right[i] * s); right = r2; up = u2; }
    const r = Math.max(2.5, Math.hypot(...pos));
    return { t, r, L: Math.log10(r), rate: 0, az: 0, el: 0, fov, pitch: 0, heading: 0, pos, target: look, right, up, fwd };
  }
  function frame(t, cam) { const c = SC.frame(t, camRec(t, cam)); S.focus(cam.look); if (town.update) town.update(c); return c; }
  return { SC, stage, frame, G, TR, THREE };
}
