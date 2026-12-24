// Timeline loading, shot resolution per frame (with transition windows), camera interpolation.
import { getEase, lerp, clamp } from './math.mjs';
import { normalizeMoves, applyMoves } from './camera.mjs';

export const DESIGN_W = 1080, DESIGN_H = 1920;
// Design-space size of a timeline: timeline.format {w,h} (longform 1920x1080) or the 1080x1920 short default.
export const designSize = (tl) => (tl?.format?.w > 0 && tl?.format?.h > 0 ? [tl.format.w, tl.format.h] : [DESIGN_W, DESIGN_H]);
export const isLongform = (tl) => tl?.profile === 'longform';
// Render size for a mode: preview = half of design size, final = design size.
export const renderSize = (tl, mode = 'preview') => { const [w, h] = designSize(tl); return mode === 'final' ? [w, h] : [Math.round(w / 2), Math.round(h / 2)]; };

export function normalizeTimeline(tl) {
  tl.fps ??= 30; tl.w ??= DESIGN_W; tl.h ??= DESIGN_H;
  if (tl.format) { tl.w = tl.format.w; tl.h = tl.format.h; }
  tl.beat_frames ??= Math.round((60 * tl.fps) / (tl.bpm || 120));
  tl.shots ??= []; tl.events ??= []; tl.captions ??= [];
  tl.frames ??= tl.shots.length ? tl.shots[tl.shots.length - 1].end : 0;
  for (const s of tl.shots) {
    s.camera ??= { keys: [{ f: 0, x: 0, y: 0, zoom: 1, rot: 0, ease: 'outCubic' }] };
    s.camera.keys ??= [{ f: 0, x: 0, y: 0, zoom: 1, rot: 0, ease: 'outCubic' }];
    s.camera.keys.sort((a, b) => a.f - b.f);
    normalizeMoves(s, tl.events, tl.format?.w);
  }
  return tl;
}

// Transition window around shot B's start: [start - floor(N/2), start + ceil(N/2)).
export function transitionWindow(shot) {
  const n = shot.in?.frames ?? 0;
  return [shot.start - Math.floor(n / 2), shot.start + Math.ceil(n / 2)];
}

// Returns {primary, secondary?, transition?, p} for global frame F.
export function resolveFrame(tl, F) {
  const shots = tl.shots;
  for (let i = 1; i < shots.length; i++) {
    const B = shots[i];
    if (!B.in || !B.in.frames) continue;
    const [w0, w1] = transitionWindow(B);
    if (F >= w0 && F < w1) {
      const p = (F - w0 + 0.5) / (w1 - w0);
      return { a: shots[i - 1], b: B, transition: B.in, p, w0, w1 };
    }
  }
  const s = shots.find((s) => F >= s.start && F < s.end) ?? shots[shots.length - 1];
  return { a: s };
}

// Camera state at local frame f of a shot. Each key's ease shapes the segment arriving at that key.
export function cameraAt(shot, f) {
  return applyMoves(keyCam(shot, f), shot, f);
}
// camera.smooth: true → one C1-continuous path through all keys (cubic Hermite, Catmull-Rom tangents on the real
// frame spacing, zoom in log space), so the camera never stops at an interior key. Per-key `ease` is ignored.
// camera.smooth_ends: "rest" (default: velocity 0 at first/last key) | "moving" (one-sided slope, for cut-the-curve seams)
function smoothCam(shot, f) {
  const keys = shot.camera.keys, n = keys.length, ends = shot.camera.smooth_ends ?? 'rest';
  const P = keys.map((k) => [k.x ?? 0, k.y ?? 0, Math.log(k.zoom ?? 1), k.rot ?? 0]);
  if (f <= keys[0].f || n === 1) return out(P[0]);
  if (f >= keys[n - 1].f) return out(P[n - 1]);
  let i = 1; while (f > keys[i].f) i++;
  const tan = (j) => {
    if (j === 0 || j === n - 1) {
      if (ends !== 'moving') return [0, 0, 0, 0];
      const a = j === 0 ? 0 : n - 2, b = a + 1, d = Math.max(1, keys[b].f - keys[a].f);
      return P[b].map((v, c) => (v - P[a][c]) / d);
    }
    const d = Math.max(1, keys[j + 1].f - keys[j - 1].f);
    return P[j + 1].map((v, c) => (v - P[j - 1][c]) / d);
  };
  const f0 = keys[i - 1].f, h = Math.max(1, keys[i].f - f0), t = clamp((f - f0) / h);
  const m0 = tan(i - 1), m1 = tan(i), t2 = t * t, t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
  return out(P[i - 1].map((v, c) => h00 * v + h10 * h * m0[c] + h01 * P[i][c] + h11 * h * m1[c]));
  function out(p) { return { x: p[0], y: p[1], zoom: Math.exp(p[2]), rot: p[3] }; }
}
function keyCam(shot, f) {
  if (shot.camera.smooth) return smoothCam(shot, f);
  const keys = shot.camera.keys;
  const val = (k) => ({ x: k.x ?? 0, y: k.y ?? 0, zoom: k.zoom ?? 1, rot: k.rot ?? 0 });
  if (f <= keys[0].f) return val(keys[0]);
  for (let i = 1; i < keys.length; i++) {
    const k0 = keys[i - 1], k1 = keys[i];
    if (f <= k1.f) {
      const t = getEase(k1.ease || 'inOutCubic')(clamp((f - k0.f) / Math.max(1, k1.f - k0.f)));
      const a = val(k0), b = val(k1);
      return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), zoom: lerp(a.zoom, b.zoom, t), rot: lerp(a.rot, b.rot, t) };
    }
  }
  return val(keys[keys.length - 1]);
}

// Frames in [a,b) touched by a set of shots (for cache slicing).
export function shotsInRange(tl, a, b) {
  return tl.shots.filter((s, i) => {
    let s0 = s.start, s1 = s.end;
    if (s.in?.frames) s0 = transitionWindow(s)[0];
    const nx = tl.shots[i + 1];
    if (nx?.in?.frames) s1 = Math.max(s1, transitionWindow(nx)[1]);
    return s0 < b && s1 > a;
  });
}

// Rewind ending: timeline.rewind = {from, frames?} → frames [from, frames) replay the reel backwards at
// accelerating-then-decelerating speed and land on frame 0, so the loop back to the start reads as a rewind.
// Returns the (fractional) source frame for output frame F, or null outside the rewind.
export function rewindSource(tl, F) {
  const rw = tl.rewind; if (!rw || F < rw.from) return null;
  const n = Math.max(2, tl.frames - rw.from), u = clamp((F - rw.from) / (n - 1));
  const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; // inOutCubic
  return (rw.from - 1) * (1 - e);
}
