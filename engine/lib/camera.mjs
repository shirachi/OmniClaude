// Camera rig: named camera moves layered on top of a shot's keyframes, so camera language is DATA the
// cinematographer writes (timeline.shots[].camera.moves) instead of code engineers hand-write.
//   "camera": { "keys": [...optional...], "moves": [ {"preset":"push_in","f0":0,"f1":90,"amount":0.12}, ... ],
//               "motion_blur": true }        // f0/f1 are LOCAL shot frames; default = whole shot
// Moves are additive (x, y, rot, dolly, focus) / multiplicative (zoom) and hold their end state after f1.
import { getEase, clamp, noise1 } from './math.mjs';

const W = 1080;
const win = (m, f) => clamp((f - m.f0) / Math.max(1, m.f1 - m.f0));
const E = (m, def) => getEase(m.ease ?? def);
const HANDHELD = { calm: { amp: 0.003, speed: 0.6 }, tense: { amp: 0.006, speed: 1.4 }, run: { amp: 0.012, speed: 2.6 } };
// Decaying punch after each local frame in m.at (snap_zoom / shake)
const punch = (m, f, decay) => (m.at ?? []).reduce((s, a) => { const k = f - a; return s + (k < 0 ? 0 : k < 2 ? k / 2 : Math.exp(-(k - 2) / decay)); }, 0);

export const PRESETS = {
  // slow push toward the subject; to:[dx,dy] re-centres on it while pushing
  push_in: (c, m, f) => { const t = E(m, 'inOutSine')(win(m, f)); c.zoom *= 1 + (m.amount ?? 0.12) * t; if (m.to) { c.x += m.to[0] * t; c.y += m.to[1] * t; } },
  // starts close, settles to the wide (never shows the world's edge)
  pull_out: (c, m, f) => { const t = E(m, 'outCubic')(win(m, f)); c.zoom *= 1 + (m.amount ?? 0.15) * (1 - t); if (m.from) { c.x += m.from[0] * (1 - t); c.y += m.from[1] * (1 - t); } },
  // vertigo: subject (mid) constant, background swells, foreground recedes. Pair with a small push_in for drama.
  dolly_zoom: (c, m, f) => { c.dolly += (m.amount ?? 0.25) * E(m, 'inOutSine')(win(m, f)); },
  // vertical rise/fall with a touch of zoom (reveal over a horizon, descend into a scene)
  crane: (c, m, f) => { const t = E(m, 'inOutCubic')(win(m, f)); c.y += (m.dy ?? -300) * t; c.zoom *= 1 + (m.amount ?? 0.04) * t; },
  // lateral travel; parallax layers sell the depth
  truck: (c, m, f) => { c.x += (m.dx ?? 200) * E(m, 'inOutSine')(win(m, f)); },
  // orbit feel in 2D: rotate through ±deg while trucking (parallax makes it read as an arc)
  arc: (c, m, f) => { const t = E(m, 'inOutSine')(win(m, f)) * 2 - 1; c.rot += (m.deg ?? 4) * t; c.x += (m.dx ?? 160) * t; },
  // fast in-shot whip to a new subject (use motion_blur on the shot)
  whip: (c, m, f) => { const t = E(m, 'inOutExpo')(win(m, f)); c.x += (m.dx ?? 0) * t; c.y += (m.dy ?? 0) * t; },
  // zoom punch on beats / hits: at:[local frames] or events:[ids]
  snap_zoom: (c, m, f) => { c.zoom *= 1 + (m.amount ?? 0.06) * punch(m, f, m.decay ?? 8); },
  // seeded handheld drift: profile calm | tense | run, or amp/speed
  handheld: (c, m, f) => { const p = { ...HANDHELD[m.profile ?? 'calm'], ...m }, s = m.seed ?? 7, k = (f * p.speed) / 20, inW = (m.f1 > m.f0 ? 1 : 0) * (m.fade ? Math.max(0, Math.min(1, (f - m.f0) / m.fade, (m.f1 - f) / m.fade)) : 1); // fade: frames to ramp the shake in and out (loop-safe first/last frames)
    c.x += noise1(k, s) * p.amp * (m.W ?? W) * inW; c.y += noise1(k, s + 11) * p.amp * (m.W ?? W) * 0.8 * inW; c.rot += noise1(k * 0.7, s + 23) * p.amp * 60 * inW; },
  // impact shake: at:[frames] or events:[ids]; px amplitude, decays over ~frames
  shake: (c, m, f) => { const a = punch(m, f, (m.frames ?? 10) / 2.5); if (a > 0.01) { c.x += noise1(f * 1.7, 31) * (m.px ?? 14) * a; c.y += noise1(f * 1.9, 37) * (m.px ?? 14) * a; } },
  // focus pull from one layer to another (blur px at 1080 wide)
  rack_focus: (c, m, f) => { const t = E(m, 'inOutSine')(win(m, f)), mx = m.max ?? 8; c.focus[m.from ?? 'fg'] = (c.focus[m.from ?? 'fg'] ?? 0) + mx * t; c.focus[m.to ?? 'bg'] = (c.focus[m.to ?? 'bg'] ?? 0) + mx * (1 - t); },
  // shallow depth of field: everything but `layer` softly blurred
  focus: (c, m, f) => { for (const L of ['bg', 'mid', 'fg']) if (L !== (m.layer ?? 'mid')) c.focus[L] = (c.focus[L] ?? 0) + (m.max ?? 5) * (L === 'bg' ? 1 : 0.7); },
  // gentle breathing drift for otherwise static shots ("nothing is ever static")
  drift: (c, m, f) => { const t = E(m, 'inOutSine')(win(m, f)); c.x += (m.dx ?? 24) * t; c.y += (m.dy ?? -16) * t; c.zoom *= 1 + (m.zoom ?? 0.025) * t; },
};
export const PRESET_NAMES = Object.keys(PRESETS);

// Resolve event ids → local frames and default windows (called once at timeline load).
export function normalizeMoves(shot, events, designW) {
  const len = shot.end - shot.start;
  for (const m of shot.camera?.moves ?? []) {
    m.f0 ??= 0; m.f1 ??= len;
    if (designW) m.W ??= designW; // longform: handheld amplitude scales with the frame width
    if (m.events) m.at = m.events.map((id) => events.find((e) => e.id === id)?.frame).filter((x) => x != null).map((fr) => fr - shot.start);
  }
}

export function applyMoves(cam, shot, f) {
  cam.dolly = 0; cam.focus = {};
  for (const m of shot.camera?.moves ?? []) { const fn = PRESETS[m.preset]; if (fn) fn(cam, m, f); }
  return cam;
}
