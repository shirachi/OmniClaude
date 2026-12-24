// Character life and performance library (library/dna/acting.md, sections performance and library).
// Pure, seeded functions of the frame number, so every render is identical. Nothing here draws:
// each character's asset maps these normalized values onto its own parts (bible/characters.json `performance.map`).
//
//   import { performAt } from '../../../engine/lib/life.mjs';
//   const p = performAt(f, { seed: 'samson', track: [{ f: 0, state: 'calm' }, { f: 120, state: 'dread', intensity: 3 }] });
//   drawSamson(ctx, x, y, { brow: p.face.brow, lids: p.lids, gaze: p.gaze, breath: p.breath, lean: p.pose.lean, ... });
import { clamp, lerp, hash, noise1, getEase } from './math.mjs';

// ---------- expressions: face channels, all normalized ----------
// brow: -1 lowered/knit .. +1 raised · inner: inner-brow lift (worry, grief) 0..1 · lids: 0 wide .. 1 closed (0.15 relaxed)
// squint: lower-lid raise 0..1 · mouth: -1 frown .. +1 smile · open: 0..1 · press: lips pressed 0..1 · asym: one-sided -1..1
// tilt: head roll deg · lift: -1 chin down .. +1 chin up · tint: body tint name (acting.md families) or null
const NEUTRAL = { brow: 0, inner: 0, lids: 0.15, squint: 0, mouth: 0, open: 0, press: 0, asym: 0, tilt: 0, lift: 0, tint: null };
export const EXPRESSIONS = {
  neutral: {},
  attentive: { brow: 0.2, lids: 0.08, lift: 0.1 },
  curious: { brow: 0.45, asym: 0.4, lids: 0.08, tilt: 7, open: 0.1 },
  thinking: { brow: -0.25, squint: 0.3, mouth: -0.1, asym: -0.3, tilt: -4, lift: 0.15 },
  hopeful: { brow: 0.3, inner: 0.35, mouth: 0.3, lids: 0.1, lift: 0.25, tint: 'gold' },
  joy: { brow: 0.4, squint: 0.55, mouth: 0.9, open: 0.4, lift: 0.2, tint: 'gold' },
  tender: { brow: 0.1, inner: 0.3, lids: 0.35, mouth: 0.35, tilt: 6, lift: -0.1, tint: 'rosy' },
  relief: { brow: 0.15, inner: 0.25, lids: 0.45, mouth: 0.3, open: 0.15, lift: -0.15 },
  awe: { brow: 0.7, inner: 0.2, lids: 0, mouth: 0.05, open: 0.45, lift: 0.5 },
  surprise: { brow: 0.95, lids: 0, mouth: 0, open: 0.7, lift: 0.2, tint: 'pale' },
  worry: { brow: -0.1, inner: 0.75, lids: 0.12, mouth: -0.25, press: 0.35, lift: -0.1 },
  fear: { brow: 0.6, inner: 0.8, lids: 0, mouth: -0.35, open: 0.35, lift: -0.25, tint: 'pale' },
  dread: { brow: -0.2, inner: 0.6, lids: 0.05, mouth: -0.3, press: 0.6, lift: -0.3, tint: 'pale' },
  sad: { brow: -0.15, inner: 0.85, lids: 0.45, mouth: -0.55, lift: -0.4, tint: 'blue' },
  grief: { brow: -0.3, inner: 1, lids: 0.6, squint: 0.4, mouth: -0.8, open: 0.3, lift: -0.55, tint: 'blue' },
  shame: { brow: -0.1, inner: 0.5, lids: 0.55, mouth: -0.3, press: 0.4, tilt: -6, lift: -0.7 },
  anger: { brow: -0.9, squint: 0.45, lids: 0.1, mouth: -0.4, press: 0.5, lift: -0.1, tint: 'red' },
  fury: { brow: -1, squint: 0.6, lids: 0.05, mouth: -0.6, open: 0.55, lift: -0.2, tint: 'red' },
  determined: { brow: -0.55, squint: 0.3, lids: 0.12, mouth: -0.1, press: 0.7, lift: 0.1 },
  disgust: { brow: -0.5, squint: 0.6, mouth: -0.5, asym: 0.6, lift: 0.2, tint: 'green' },
  smug: { brow: 0.1, lids: 0.45, mouth: 0.45, asym: 0.8, tilt: 5, lift: 0.3 },
  suspicious: { brow: -0.45, squint: 0.55, lids: 0.3, mouth: -0.1, asym: 0.5, tilt: -3 },
  tired: { brow: -0.05, inner: 0.2, lids: 0.65, mouth: -0.2, lift: -0.35, tint: 'blue' },
  resolve: { brow: -0.2, inner: 0.15, lids: 0.2, mouth: 0.1, press: 0.45, lift: 0.2 },
};

/** Expression at screen intensity 0..5 (0 = neutral, 3 = the table value, 5 = caricature, ×1.5). */
export function expression(name, intensity = 3) {
  const e = EXPRESSIONS[name];
  if (!e) throw new Error(`life: unknown expression "${name}" (${Object.keys(EXPRESSIONS).join(', ')})`);
  const k = clamp(intensity, 0, 5) / 3, out = { ...NEUTRAL };
  for (const [ch, v] of Object.entries(e)) if (ch !== 'tint') out[ch] = NEUTRAL[ch] + (v - NEUTRAL[ch]) * k;
  out.tint = intensity >= 1.5 ? e.tint ?? null : null;
  return clampFace(out);
}
const clampFace = (o) => ({ ...o, brow: clamp(o.brow, -1, 1), inner: clamp(o.inner), lids: clamp(o.lids), squint: clamp(o.squint), mouth: clamp(o.mouth, -1, 1), open: clamp(o.open), press: clamp(o.press), asym: clamp(o.asym, -1, 1), lift: clamp(o.lift, -1, 1) });
export function blendFace(a, b, k) {
  const out = {};
  for (const ch of Object.keys(NEUTRAL)) out[ch] = ch === 'tint' ? (k < 0.5 ? a.tint : b.tint) : lerp(a[ch], b[ch], k);
  return out;
}
/** Two truths at once: the outer mask, with `leak` showing through the eyes and brows at strength k (0..1). */
export function masked(outer, leak, k = 0.35) {
  const out = { ...outer };
  for (const ch of ['brow', 'inner', 'lids', 'squint']) out[ch] = lerp(outer[ch], leak[ch], k);
  return out;
}

// ---------- poses: body channels, all normalized ----------
// cog: centre of gravity -1 low (slumped, afraid) .. +1 high (chin and chest up) · lean: -1 back .. +1 forward
// shoulders: -1 dropped .. +1 raised/tense · open: -1 closed (arms in, turned away) .. +1 open chest and palms
// headTilt deg · headLift -1..1 · hands: gesture names, each must have a verb (acting.md) · weight: 0 light/quick .. 1 heavy/slow
const NEUTRAL_POSE = { cog: 0, lean: 0, shoulders: 0, open: 0, headTilt: 0, headLift: 0, weight: 0.5, hands: ['rest', 'rest'] };
export const POSES = {
  neutral: {},
  idle_open: { open: 0.3, cog: 0.1 },
  listening: { lean: 0.25, headTilt: 6, open: 0.2 },
  reach: { lean: 0.6, open: 0.6, cog: 0.1, hands: ['reach', 'rest'] },
  offer: { lean: 0.3, open: 0.8, hands: ['offer', 'offer'] },
  point_out: { lean: 0.2, open: 0.3, cog: 0.3, hands: ['point', 'rest'] },
  protect: { lean: -0.3, shoulders: 0.6, open: -0.8, cog: -0.4, hands: ['shield', 'shield'] },
  recoil: { lean: -0.8, shoulders: 0.8, open: -0.5, cog: -0.2, headLift: -0.2, hands: ['shield', 'rest'] },
  cower: { lean: -0.2, shoulders: 0.9, open: -1, cog: -0.9, headLift: -0.6, weight: 0.3, hands: ['hold_self', 'hold_self'] },
  slump: { lean: 0.1, shoulders: -0.8, open: -0.4, cog: -0.7, headLift: -0.6, weight: 0.9, hands: ['hang', 'hang'] },
  kneel: { cog: -1, lean: 0.2, shoulders: -0.3, headLift: -0.3, weight: 0.8 },
  pray: { cog: -0.8, lean: 0.1, open: -0.2, headLift: -0.4, hands: ['clasp', 'clasp'] },
  look_up: { cog: 0.2, lean: -0.2, open: 0.5, headLift: 0.9, hands: ['rest', 'rest'] },
  stand_tall: { cog: 0.9, shoulders: -0.2, open: 0.5, headLift: 0.3, weight: 0.4 },
  stride: { cog: 0.5, lean: 0.4, open: 0.2, weight: 0.4, hands: ['swing', 'swing'] },
  brace: { cog: -0.2, lean: 0.4, shoulders: 0.5, open: -0.2, weight: 0.9, hands: ['fist', 'fist'] },
  confront: { cog: 0.6, lean: 0.5, shoulders: 0.4, open: 0.1, headLift: -0.1, hands: ['fist', 'rest'] },
  defeat: { cog: -0.8, lean: 0.3, shoulders: -1, open: -0.3, headLift: -0.9, weight: 1, hands: ['hang', 'hang'] },
  turn_away: { lean: -0.1, open: -0.9, headTilt: -8, headLift: -0.3, hands: ['hold_self', 'rest'] },
  hesitate: { lean: -0.15, shoulders: 0.3, open: -0.2, headLift: -0.1, weight: 0.6, hands: ['half_raise', 'rest'] },
  embrace: { lean: 0.5, open: 0.9, cog: 0, hands: ['hold_other', 'hold_other'] },
  triumph: { cog: 1, lean: -0.1, open: 1, headLift: 0.6, weight: 0.3, hands: ['raise', 'raise'] },
};
export const GESTURES = ['rest', 'reach', 'offer', 'point', 'shield', 'hold_self', 'hang', 'clasp', 'swing', 'fist', 'half_raise', 'hold_other', 'raise', 'touch_face', 'count', 'stop'];
export function pose(name) {
  const p = POSES[name];
  if (!p) throw new Error(`life: unknown pose "${name}" (${Object.keys(POSES).join(', ')})`);
  return { ...NEUTRAL_POSE, ...p, hands: [...(p.hands ?? NEUTRAL_POSE.hands)] };
}
export function blendPose(a, b, k) {
  const out = { hands: k < 0.5 ? a.hands : b.hands };
  for (const ch of Object.keys(NEUTRAL_POSE)) if (ch !== 'hands') out[ch] = lerp(a[ch], b[ch], k);
  return out;
}

// ---------- emotional body states: one consistent physical behaviour per state ----------
// blink: per minute · burst: chance of a double blink · breath: breaths per minute · depth 0..1 · ratio: inhale share of a cycle
// gaze: fixation length in frames (short = darting) · spread: how far the eyes wander · tempo: movement speed multiplier
export const STATES = {
  calm: { expr: 'neutral', pose: 'idle_open', blink: 14, burst: 0.05, breath: 13, depth: 0.45, ratio: 0.4, gaze: 46, spread: 0.25, tempo: 1 },
  attentive: { expr: 'attentive', pose: 'listening', blink: 9, burst: 0.02, breath: 14, depth: 0.35, ratio: 0.4, gaze: 60, spread: 0.12, tempo: 1 },
  curious: { expr: 'curious', pose: 'listening', blink: 12, burst: 0.05, breath: 15, depth: 0.4, ratio: 0.4, gaze: 22, spread: 0.45, tempo: 1.1 },
  joy: { expr: 'joy', pose: 'idle_open', blink: 16, burst: 0.1, breath: 16, depth: 0.55, ratio: 0.42, gaze: 30, spread: 0.3, tempo: 1.2 },
  hope: { expr: 'hopeful', pose: 'look_up', blink: 11, burst: 0.04, breath: 12, depth: 0.6, ratio: 0.45, gaze: 70, spread: 0.12, tempo: 0.95 },
  tender: { expr: 'tender', pose: 'listening', blink: 9, burst: 0.02, breath: 10, depth: 0.5, ratio: 0.4, gaze: 80, spread: 0.08, tempo: 0.8 },
  relief: { expr: 'relief', pose: 'slump', blink: 12, burst: 0.08, breath: 9, depth: 0.85, ratio: 0.35, gaze: 50, spread: 0.2, tempo: 0.8 },
  awe: { expr: 'awe', pose: 'look_up', blink: 4, burst: 0, breath: 8, depth: 0.7, ratio: 0.5, gaze: 120, spread: 0.06, tempo: 0.6 },
  tension: { expr: 'worry', pose: 'hesitate', blink: 22, burst: 0.25, breath: 20, depth: 0.25, ratio: 0.45, gaze: 16, spread: 0.4, tempo: 1.1 },
  dread: { expr: 'dread', pose: 'protect', blink: 6, burst: 0.1, breath: 18, depth: 0.2, ratio: 0.5, gaze: 90, spread: 0.05, tempo: 0.7 },
  fear: { expr: 'fear', pose: 'recoil', blink: 26, burst: 0.4, breath: 30, depth: 0.3, ratio: 0.5, gaze: 9, spread: 0.6, tempo: 1.4 },
  sad: { expr: 'sad', pose: 'slump', blink: 10, burst: 0.08, breath: 10, depth: 0.5, ratio: 0.35, gaze: 70, spread: 0.1, tempo: 0.7, look: [0, 0.5] },
  grief: { expr: 'grief', pose: 'defeat', blink: 8, burst: 0.3, breath: 12, depth: 0.6, ratio: 0.3, gaze: 60, spread: 0.1, tempo: 0.55, look: [0, 0.6], sob: true },
  shame: { expr: 'shame', pose: 'turn_away', blink: 18, burst: 0.2, breath: 14, depth: 0.3, ratio: 0.4, gaze: 25, spread: 0.3, tempo: 0.8, look: [-0.4, 0.6] },
  anger: { expr: 'anger', pose: 'confront', blink: 5, burst: 0, breath: 20, depth: 0.55, ratio: 0.45, gaze: 100, spread: 0.04, tempo: 1.2 },
  determined: { expr: 'determined', pose: 'stride', blink: 7, burst: 0, breath: 15, depth: 0.5, ratio: 0.45, gaze: 110, spread: 0.04, tempo: 1.1 },
  reflection: { expr: 'thinking', pose: 'neutral', blink: 10, burst: 0.03, breath: 9, depth: 0.5, ratio: 0.4, gaze: 55, spread: 0.2, tempo: 0.7, look: [0.3, -0.3] },
  defeat: { expr: 'tired', pose: 'defeat', blink: 9, burst: 0.05, breath: 9, depth: 0.7, ratio: 0.3, gaze: 90, spread: 0.05, tempo: 0.5, look: [0, 0.8] },
  held: { expr: 'dread', pose: 'hesitate', blink: 0, burst: 0, breath: 0, depth: 0, ratio: 0.5, gaze: 200, spread: 0, tempo: 0.4 }, // the held breath before the hit
};

// ---------- eye and breath life ----------
/** Lid closure 0..1 from blinks, added on top of the expression's `lids`. rate per minute; burst = double-blink chance. */
export function blink(f, seed = 'x', { rate = 14, burst = 0.05, dur = 6 } = {}) {
  if (rate <= 0) return 0;
  const slot = (30 * 60) / rate, k = Math.floor(f / slot);
  let v = 0;
  for (const j of [k - 1, k]) {
    const start = j * slot + hash(seed, 'blink', j) * Math.max(1, slot - dur * 2.5);
    v = Math.max(v, lidCurve(f - start, dur));
    if (hash(seed, 'burst', j) < burst) v = Math.max(v, lidCurve(f - start - dur - 2, dur));
  }
  return v;
}
// fast close, one fully closed frame (so every blink is visible at 30 fps), slower open: a blink is not symmetric
function lidCurve(t, dur) {
  if (t < 0 || t > dur) return 0;
  const c = Math.max(1, dur / 3 - 0.5);
  if (t < c) return t / c;
  if (t < c + 1) return 1;
  return 1 - getEase('outQuad')(clamp((t - c - 1) / Math.max(1, dur - c - 1)));
}
/** Pupil offset [x, y] in -1..1 eye units: fixations with quick 2-frame saccades plus tiny drift. look = resting target. */
export function gaze(f, seed = 'x', { hold = 46, spread = 0.25, look = [0, 0], saccade = 2 } = {}) {
  const k = Math.floor(f / hold), t = f - k * hold;
  const at = (j) => [look[0] + (hash(seed, 'gx', j) * 2 - 1) * spread, look[1] + (hash(seed, 'gy', j) * 2 - 1) * spread * 0.6];
  const a = at(k - 1), b = at(k), e = t < saccade ? getEase('outQuad')(t / saccade) : 1;
  const d = 0.02 * noise1(f / 9, hash(seed, 'drift'));
  return [clamp(lerp(a[0], b[0], e) + d, -1, 1), clamp(lerp(a[1], b[1], e) + d, -1, 1)];
}
/** Breath 0..1 (0 = exhaled, 1 = full) for chest rise, shoulder lift and nostril/mouth. Inhale is shorter than exhale. */
export function breath(f, seed = 'x', { bpm = 13, depth = 0.45, ratio = 0.4, sob = false } = {}) {
  if (bpm <= 0 || depth <= 0) return 0.5 * depth;
  const period = (30 * 60) / bpm, ph = (f / period + hash(seed, 'breath')) % 1;
  let v = ph < ratio ? getEase('inOutSine')(ph / ratio) : 1 - getEase('inOutSine')((ph - ratio) / (1 - ratio));
  if (sob) v *= 0.75 + 0.25 * Math.abs(Math.sin(ph * Math.PI * 7)); // catching inhales
  return clamp(v * depth);
}

// ---------- the performance track ----------
/**
 * Everything a character needs at frame f, from a track of states [{f, state, intensity?, expr?, pose?, mask?, look?}].
 * A change follows acting.md's recipe: a 3-4 f anticipation squint, the face swaps under it, the body settles over
 * `settle` frames with a small overshoot. `mask: {expr, k}` plays two truths (outer face, inner leak at k).
 */
export function performAt(f, { seed = 'x', track = [{ f: 0, state: 'calm' }], settle = 10 } = {}) {
  const tr = [...track].sort((a, b) => a.f - b.f);
  let i = 0;
  while (i + 1 < tr.length && tr[i + 1].f <= f) i++;
  const cur = tr[i], prev = tr[Math.max(0, i - 1)];
  const S = (e) => ({ ...(STATES[e.state] ?? STATES.calm), ...(e.state && !STATES[e.state] ? err(e.state) : {}) });
  const sc = S(cur), sp = S(prev);
  const faceOf = (e, s) => {
    const base = expression(e.expr ?? s.expr, e.intensity ?? 3);
    return e.mask ? masked(base, expression(e.mask.expr, e.mask.intensity ?? 3), e.mask.k ?? 0.35) : base;
  };
  const dt = f - cur.f, changing = i > 0 && dt < settle;
  const kf = changing ? clamp(dt / 3) : 1; // face swaps fast, under the squint
  const kb = changing ? clamp(getEase('outBack')(clamp(dt / settle))) : 1; // body settles with overshoot
  const face = changing ? blendFace(faceOf(prev, sp), faceOf(cur, sc), kf) : faceOf(cur, sc);
  const body = changing ? blendPose(pose(prev.pose ?? sp.pose), pose(cur.pose ?? sc.pose), kb) : pose(cur.pose ?? sc.pose);
  // anticipation: the squint in the 4 frames before the next change (and the first 2 after it)
  const next = tr[i + 1], toNext = next ? next.f - f : Infinity;
  const ant = toNext <= 4 ? 1 - (toNext - 1) / 4 : changing && dt < 2 ? 1 - dt / 2 : 0;
  face.squint = clamp(face.squint + 0.35 * ant); face.lids = clamp(face.lids + 0.2 * ant);
  const life = changing ? { ...sp, ...lerpLife(sp, sc, clamp(dt / settle)) } : sc;
  const look = cur.look ?? sc.look ?? [0, 0];
  const lids = clamp(face.lids + (1 - face.lids) * blink(f, seed, { rate: life.blink, burst: life.burst }));
  return {
    state: cur.state, face, pose: body, lids,
    gaze: gaze(f, seed, { hold: Math.round(life.gaze), spread: life.spread, look }),
    breath: breath(f, seed, { bpm: life.breath, depth: life.depth, ratio: life.ratio, sob: !!sc.sob && !changing }),
    tempo: life.tempo, anticipation: ant, changing,
  };
}
function lerpLife(a, b, k) {
  const o = {};
  for (const ch of ['blink', 'burst', 'breath', 'depth', 'ratio', 'gaze', 'spread', 'tempo']) o[ch] = lerp(a[ch], b[ch], k);
  return o;
}
function err(name) { throw new Error(`life: unknown state "${name}" (${Object.keys(STATES).join(', ')})`); }

/** Group reactions travel in a wave: frame offset for member i of n (first reacts on the cause, the rest stagger). */
export const reactionDelay = (i, seed = 'crowd', { step = 3, jitter = 3 } = {}) => (i === 0 ? 0 : Math.round(i * step + hash(seed, 'wave', i) * jitter));
