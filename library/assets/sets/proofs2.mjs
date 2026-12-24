// proofs2.mjs: renders the bethlehem and village proofs (marks labelled, two cast figures on marks) and runs the set checks.
//   node library/assets/sets/proofs2.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { drawChar, charHeight } from '../cast-layered/rig2.mjs';
import bethlehem, { SKY_TOP } from './bethlehem.mjs';
import village, { tableFront } from './village.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const scaleOf = (id, s) => (s * 648) / charHeight(id);
function proof(file, set, variant, state, cast, up = [], post) {
  const c = createCanvas(1920, 1080), g = c.getContext('2d'), f = 40, env = { variant, f, t: f / 30, state };
  set.draw(g, 'bg', env); set.draw(g, 'mid', env);
  for (const [id, mark, pose] of cast) { const m = set.marks[mark], sit = pose.sit ? m.sit : 0; if (!sit) { g.fillStyle = 'rgba(40,25,15,0.22)'; g.beginPath(); g.ellipse(m.x, m.y + 2, 70 * m.s, 11 * m.s, 0, 0, 7); g.fill(); } drawChar(g, id, { x: m.x, y: m.y + sit, scale: scaleOf(id, m.s), face: m.face, ...pose }); }
  post?.(g, env); set.draw(g, 'fg', env);
  g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [name, m] of Object.entries(set.marks)) {
    g.fillStyle = '#c8321e'; g.beginPath(); g.arc(m.x, m.y, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m.x, m.y, 3, 0, 7); g.fill();
    const t = `${name}  s${m.s}${m.seatY ? `  seat y${m.seatY}` : ''}`, w = g.measureText(t).width + 18, y = m.y + (up.includes(name) ? -30 : 32);
    g.fillStyle = 'rgba(32,23,19,0.82)'; g.beginPath(); g.roundRect(m.x - w / 2, y - 15, w, 30, 8); g.fill(); g.fillStyle = '#fff6e0'; g.fillText(t, m.x, y);
  }
  fs.writeFileSync(file, c.toBuffer('image/png'));
}
proof(`${here}proof_bethlehem_day.png`, bethlehem, 'day', {}, [['ruth', 'field_mid', {}], ['boaz', 'boaz_R', {}]], ['floor_C', 'reapers_bg']);
proof(`${here}proof_bethlehem_night.png`, bethlehem, 'night', {}, [['ruth', 'floor_C', {}], ['boaz', 'boaz_R', {}]], ['field_mid', 'reapers_bg']);
proof(`${here}proof_village_vineyard.png`, village, 'vineyard_day', {}, [['ruth', 'vine_L', {}], ['boaz', 'table_R', { sit: true }]], ['crowd_bg', 'vine_L', 'vine_R'], tableFront);
proof(`${here}proof_village_feast.png`, village, 'feast', { card: 1575 }, [['naomi', 'table_L', { sit: true }], ['jesus', 'table_C', { sit: true }]], ['crowd_bg', 'vine_L', 'vine_R'], tableFront);

// checks: overscan (bg opaque over the 10% margin; bethlehem also over the tall sky), determinism (f 37, 900, 37), no forbidden calls
let ok = true;
for (const set of [bethlehem, village]) for (const variant of set.variants) {
  const up = set === bethlehem ? -SKY_TOP : 108, c = createCanvas(2304, 1188 + up), g = c.getContext('2d'); g.translate(192, up); set.draw(g, 'bg', { variant, f: 12, state: {} });
  const d = g.getImageData(0, 0, 2304, 1188 + up).data; let holes = 0; for (let i = 3; i < d.length; i += 4) if (d[i] !== 255) holes++;
  const h = (f) => { const cc = createCanvas(960, 540), gg = cc.getContext('2d'); gg.scale(0.5, 0.5); for (const l of ['bg', 'mid', 'fg']) set.draw(gg, l, { variant, f, state: { glance: 0.5 } }); return crypto.createHash('md5').update(cc.toBuffer('image/png')).digest('hex'); };
  const a = h(37), b = h(900), a2 = h(37), t0 = performance.now(); for (const l of ['bg', 'mid', 'fg']) set.draw(createCanvas(1920, 1080).getContext('2d'), l, { variant, f: 5, state: {} });
  const good = holes === 0 && a === a2 && a !== b; ok &&= good;
  console.log(`${set.name}/${variant}: bg holes ${holes}, deterministic ${a === a2}, animates ${a !== b}, ${(performance.now() - t0).toFixed(0)} ms/frame ${good ? 'OK' : 'FAIL'}`);
}
for (const n of ['bethlehem.mjs', 'village.mjs']) { const src = fs.readFileSync(here + n, 'utf8'); const bad = /Math\.random|Date\b|shadowBlur|\.filter\s*=/.test(src); ok &&= !bad; console.log(`${n}: forbidden calls ${bad ? 'FOUND' : 'none'}`); }
console.log(ok ? 'ALL CHECKS OK' : 'CHECKS FAILED'); process.exitCode = ok ? 0 : 1;
