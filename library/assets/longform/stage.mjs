// stage.mjs: shot data -> picture (docs/longform.md §6). A sub-reel's scenes/stage.mjs delegates here; every shot carries `stage`:
//   { set, variant, state,                               // set module in library/assets/sets, per-shot set state
//     cast:  [{ id, mark | at:[x,y,s], face, expr, state, hold:{prop, side, ...propState}, track:[{f, action, ...params, pose:{raw rig2 overrides}, expr, hold}] }],
//     props: [{ name, mark | at:[x,y], s, z:'back'|'front', from, state }],
//     cards: [{ type:'word'|'text'|'chips'|'label', at: mark | [x,y], start, end, ... }] }
// Cast, props and cards are drawn inside the set's 'mid' layer so feet stay on their marks under any camera move.
// Unknown set, mark, action or prop throws with the list of what exists. A set file that is not on disk yet draws a labelled placeholder.
import fs from 'node:fs';
import { drawChar, charHeight, anchors, armPts } from '../cast-layered/rig2.mjs';
import { drawWordCard, scriptFont, latinFont, PAL } from './cards.mjs';
import { ACTIONS } from '../actions/index.mjs';
import { PROPS, HELD } from '../props/index.mjs';
import { performAt } from '../../../engine/lib/life.mjs';

const SETS = {}, SET_DIR = new URL('../sets/', import.meta.url);
if (fs.existsSync(SET_DIR)) for (const n of fs.readdirSync(SET_DIR)) if (n.endsWith('.mjs') && !n.startsWith('_') && /export default/.test(fs.readFileSync(new URL(n, SET_DIR), 'utf8'))) { const m = (await import(new URL(n, SET_DIR).href)).default; if (m?.name) SETS[m.name] = m; }
export const sets = SETS;
export const missingSets = (timeline) => [...new Set(timeline.shots.map((s) => s.stage?.set).filter((n) => n && !SETS[n]))];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const need = (map, key, what) => { if (map[key] == null) throw new Error(`stage: unknown ${what} "${key}" (have: ${Object.keys(map).join(', ')})`); return map[key]; };

function merge(P, d) {
  for (const [k, v] of Object.entries(d ?? {})) {
    if (v === undefined) continue;
    if (k === 'arms') P.arms = { ...P.arms, ...v, front: { ...(P.arms?.front ?? {}), ...(v.front ?? {}) } };
    else if (k === 'legs') P.legs = v;
    else P[k] = v;
  }
}
/** Resolve one cast member's pose at local frame f. Returns the rig2 pose plus {id, H}. */
export function resolvePose(c, f, set, shot) {
  const marks = set?.marks ?? {}, at = (m) => (Array.isArray(m) ? { x: m[0], y: m[1], s: m[2] ?? 1 } : need(marks, m, `mark in set ${set?.name}`));
  const m = at(c.at ?? c.mark), P = { x: m.x + (c.dx ?? 0), y: m.y, s: (m.s ?? 1) * (c.s ?? 1), face: c.face ?? m.face ?? 'right', expr: c.expr ?? 'neutral', arms: {}, legs: {} };
  const target = (t) => { if (Array.isArray(t)) return t; const o = (shot.stage.cast ?? []).find((o) => o.id === t); if (o) { const q = at(o.at ?? o.mark); return [q.x, q.y - 400 * (q.s ?? 1)]; } const q = at(t); return [q.x, q.y]; };
  let hold = c.hold; const rig = anchors(c.id), R2D = 180 / Math.PI, lerp = (a, b, k) => a + (b - a) * k, wrap = (d) => ((d + 540) % 360) - 180;
  const chin = (v) => { // 'chin' = hand under the chin (head anchors); {reach:[worldX, worldY]} = hand to a point in the set, elbow hanging below the line like an arm
    if (v === 'chin') return { hand: [rig.attach[0] + rig.head.feat.mouthX + 4, rig.attach[1] + rig.head.face.chin + 14] };
    if (v?.reach) { const sc = (648 * P.s) / charHeight(c.id), dr = P.face === 'left' ? -1 : 1; return { hand: [(v.reach[0] - P.x) / (sc * dr) + rig.body.size[0] / 2, (v.reach[1] - P.y) / sc + rig.body.hem + rig.body.legLen - (P.bob ?? 0) - (P.crouch ?? 0)], elbow: 'down' }; }
    return v; };
  const toAB = (side, spec) => { const p = armPts(rig, side, chin(spec)), sd = side === 'L' ? -1 : 1, a = Math.atan2(sd * (p.E[0] - p.S[0]), p.E[1] - p.S[1]) * R2D, a2 = Math.atan2(sd * (p.H[0] - p.E[0]), p.H[1] - p.E[1]) * R2D; return { a, b: wrap(a2 - a) }; };
  const legOf = (q) => { const ft = q?.foot ?? [0, 0]; return { foot: ft, knee: q?.knee ?? [ft[0] * 0.5, -40 + ft[1] * 0.5] }; }, l2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const blend = (Q, k) => { // ease from the pose before this track entry into it: no popping limbs
    for (const n of ['lean', 'tilt', 'crouch', 'bob']) if ((Q[n] ?? 0) !== (P[n] ?? 0)) P[n] = lerp(Q[n] ?? 0, P[n] ?? 0, k);
    if (Q.look || P.look) P.look = l2(Q.look ?? [0, 0], P.look ?? [0, 0], k);
    const legs = {}; for (const sd of ['L', 'R']) { const a = legOf(Q.legs?.[sd]), b = legOf(P.legs?.[sd]); legs[sd] = { foot: l2(a.foot, b.foot, k), knee: l2(a.knee, b.knee, k) }; } if (JSON.stringify(Q.legs ?? {}) !== JSON.stringify(P.legs ?? {})) P.legs = legs;
    const arms = { ...P.arms, front: { ...(P.arms?.front ?? {}) } };
    for (const sd of ['L', 'R']) if (JSON.stringify(Q.arms?.[sd] ?? null) !== JSON.stringify(P.arms?.[sd] ?? null)) { const a = toAB(sd, Q.arms?.[sd]), b = toAB(sd, P.arms?.[sd]); arms[sd] = { a: lerp(a.a, b.a, k), b: lerp(a.b, b.b, k) }; if (Q.arms?.front?.[sd]) arms.front[sd] = true; }
    P.arms = arms;
  };
  const fe = Math.max(0, f); // a transition pre-roll (f < 0) shows the opening pose, never the untracked default
  for (const seg of [...(c.track ?? [])].sort((a, b) => a.f - b.f)) {
    if (fe < seg.f) break;
    const fn = need(ACTIONS, seg.action ?? 'idle', 'action'), H = 648 * P.s;
const bl = seg.blend ?? 8, Q = seg.f > 0 && fe - seg.f < bl ? JSON.parse(JSON.stringify(P)) : null;
    merge(P, fn(fe - seg.f, seg, { pose: P, start: { x: P.x, y: P.y, s: P.s }, mark: at, target, H, seed: c.id, rig, scale: H / charHeight(c.id) }));
    if (seg.expr) P.expr = seg.expr;
    if (seg.pose) merge(P, seg.pose);
    if ('hold' in seg) hold = seg.hold;
    if (Q) { const k = (fe - seg.f) / bl; blend(Q, k * k * (3 - 2 * k)); }
  }
  for (const side of ['L', 'R']) if (P.arms?.[side] === 'chin' || P.arms?.[side]?.reach) P.arms[side] = chin(P.arms[side]);
  const perf = shot.performance?.find((p) => p.who === c.id)?.track ?? [{ f: 0, state: c.state ?? 'calm' }];
  const life = performAt(f, { seed: c.id, track: perf });
  const g = life.gaze ?? [0, 0], look = P.look ? [clamp(P.look[0] + g[0] * 0.25, -1, 1), clamp(P.look[1] + g[1] * 0.25, -1, 1)] : g;
  const pose = { x: P.x, y: P.y, scale: (648 * P.s) / charHeight(c.id), face: P.face, expr: P.expr, look, blink: clamp(life.lids ?? 0), breath: typeof life.breath === 'number' ? life.breath : (life.breath?.v ?? 0),
    talk: P.talk, arms: P.arms, legs: P.legs, lean: P.lean, tilt: P.tilt, bob: P.bob, crouch: P.crouch, sx: P.sx, extra: P.extra ?? false };
  if (hold) { const h = typeof hold === 'string' ? { prop: hold } : hold, fn = need(HELD, h.prop, 'held prop'); pose.hold = { side: h.side ?? 'R', draw: (cx, armW) => fn(cx, armW, { ...h, f }) }; if (h.front !== false) pose.arms = { ...pose.arms, front: { ...(pose.arms?.front ?? {}), [h.side ?? 'R']: true } }; }
  return { id: c.id, pose };
}

function textCard(c, f, o, x, y) { // an English word on a paper card; ghost = the grey assumption beside it
  const t = clamp((f - (o.start ?? 0)) / 10), out = o.end != null ? clamp((o.end - f) / 8) : 1; if (t <= 0 || out <= 0) return;
  const w = o.w ?? 520, h = o.h ?? 200, lf = latinFont();
  c.save(); c.translate(x, y + (1 - t) * 14 + (o.ghost ? (1 - out) * 60 : 0)); c.rotate(o.ghost ? (1 - out) * 0.2 : 0); c.globalAlpha = t * out * (o.ghost ? 0.85 : 1);
  if (o.ghost) { c.setLineDash([12, 10]); c.strokeStyle = '#857c6e'; c.lineWidth = 3; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 20); c.stroke(); c.setLineDash([]); }
  else { c.shadowColor = PAL.shade; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = PAL.paper; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 22); c.fill(); c.shadowColor = 'transparent'; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = o.ghost ? '#6b6357' : PAL.ink; let size = o.size ?? 96; c.font = `${o.ghost ? 'italic ' : ''}${size}px "${lf}"`;
  const tw = c.measureText(o.text).width; if (tw > w - 60) { size = Math.floor(size * (w - 60) / tw); c.font = `${o.ghost ? 'italic ' : ''}${size}px "${lf}"`; }
  c.fillText(o.text, 0, 4); c.restore();
}
function chips(c, f, o, x, y) { // reference chips in a row; each lights at start + i * step
  const lf = latinFont(), items = o.items ?? [], gap = 18; c.save(); c.font = `600 34px "${lf}"`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.direction = 'ltr';
  const ws = items.map((t) => c.measureText(t).width + 44), total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1); let cx = x - total / 2;
  items.forEach((t, i) => { const k = clamp((f - (o.start ?? 0) - i * (o.step ?? 0)) / 8), w = ws[i]; if (k > 0) { c.save(); c.globalAlpha = k; c.translate(cx + w / 2, y + (1 - k) * 10); c.fillStyle = o.lit === false ? PAL.paper : PAL.accent; c.beginPath(); c.roundRect(-w / 2, -29, w, 58, 29); c.fill(); c.fillStyle = o.lit === false ? PAL.ink : PAL.paper; c.fillText(t, 0, 2); c.restore(); } cx += w + gap; });
  c.restore();
}
function label(c, f, o, x, y) { // small scene label: original script, transliteration, gloss on one plate
  const k = clamp((f - (o.start ?? 0)) / 10); if (k <= 0) return; const sf = scriptFont(), lf = latinFont(), w = o.w ?? 440, h = 204;
  c.save(); c.globalAlpha = k; c.translate(x, y + (1 - k) * 10); c.scale(o.k ?? 1, o.k ?? 1); c.fillStyle = 'rgba(245,238,220,0.94)'; c.shadowColor = PAL.shade; c.shadowBlur = 16; c.shadowOffsetY = 6; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 20); c.fill(); c.shadowColor = 'transparent';
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.direction = o.lang === 'he' ? 'rtl' : 'ltr'; c.fillStyle = PAL.ink; c.font = `84px "${sf}"`; c.fillText(o.script, 0, -24);
  c.direction = 'ltr'; c.fillStyle = PAL.accent; c.font = `italic 34px "${lf}"`; c.fillText(o.translit ?? '', 0, 46); c.fillStyle = PAL.ink; c.font = `28px "${lf}"`; c.fillText(o.gloss ?? '', 0, 84); c.restore();
}

export function render(ctx, f, api) {
  const shot = api.shot, sd = shot.stage; if (!sd) throw new Error(`stage: shot ${shot.id} has no stage data`);
  const set = SETS[sd.set], W = api.W, H = api.H, env = { variant: sd.variant, f, t: f / 30, state: sd.state ?? {} };
  const at = (m) => (Array.isArray(m) ? { x: m[0], y: m[1], s: m[2] ?? 1 } : need(set?.marks ?? {}, m, `mark in set ${sd.set}`));
  if (!set) { // set file not written yet: labelled placeholder so the rest of the chapter still renders
    api.layer('bg', (c) => { c.fillStyle = '#3a3f46'; c.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H * 1.2); c.fillStyle = '#c9c2b2'; c.font = '48px Arial'; c.textAlign = 'center'; c.fillText(`set "${sd.set}" missing`, W / 2, H / 2); });
    return;
  }
  const prop = (c, p) => { const m = at(p.at ?? p.mark); let x = m.x, y = m.y; if (p.from) { const a = at(p.from), k = clamp((f - (p.f0 ?? 0)) / Math.max(1, (p.f1 ?? 60) - (p.f0 ?? 0))), e = k * k * (3 - 2 * k); x = a.x + (x - a.x) * e; y = a.y + (y - a.y) * e; } if ((p.start != null && f < p.start) || (p.end != null && f >= p.end)) return; c.save(); if (p.fade) c.globalAlpha = clamp((f - (p.start ?? 0)) / p.fade); need(PROPS, p.name, 'prop')(c, x + (p.dx ?? 0), y + (p.dy ?? 0), (p.s ?? 1) * (m.s ?? 1), { ...(p.state ?? {}), f }); c.restore(); };
  api.layer('bg', (c) => set.draw(c, 'bg', env));
  api.layer('mid', (c) => {
    set.draw(c, 'mid', env);
    for (const p of sd.props ?? []) if (p.z !== 'front') prop(c, p);
    for (const o of sd.cards ?? []) {
      const m = at(o.at ?? 'card_R'), x = m.x + (o.dx ?? 0), y = m.y + (o.dy ?? 0);
      if (o.type === 'word') drawWordCard(c, f, { ...o, x, y, seed: x });
      else if (o.type === 'text') textCard(c, f, o, x, y);
      else if (o.type === 'chips') chips(c, f, o, x, y);
      else if (o.type === 'label') label(c, f, o, x, y);
      else throw new Error(`stage: unknown card type "${o.type}"`);
    }
    const cast = (sd.cast ?? []).map((m) => resolvePose(m, f, set, shot)).sort((a, b) => a.pose.y - b.pose.y);
    for (const m of cast) { // contact shadow, then the figure
      c.fillStyle = 'rgba(30,20,10,0.16)'; c.beginPath(); c.ellipse(m.pose.x, m.pose.y + 2, 105 * m.pose.scale * 1.6, 13 * m.pose.scale * 1.6, 0, 0, 6.2832); c.fill();
      drawChar(c, m.id, m.pose);
    }
    for (const p of sd.props ?? []) if (p.z === 'front') prop(c, p);
  });
  api.layer('fg', (c) => set.draw(c, 'fg', env));
}

