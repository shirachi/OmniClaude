// proofs_c4c6.mjs: renders proof_roman_day.png, proof_roman_lamp.png, proof_golgotha.png, proof_stairwell.png and runs set checks.
//   node library/assets/sets/proofs_c4c6.mjs [<original apartment.mjs copy>]   (the copy: checks that evening and night still render the same)
// Crowd rigs are flat and live elsewhere, so layered cast stand in for them here (children at 0.6x).
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { drawChar, charHeight } from '../cast-layered/rig2.mjs';
import roman from './roman_house.mjs';
import golgotha from './golgotha.mjs';
import apartment, { STAIRS } from './apartment.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const scaleOf = (id, s) => (s * 648) / charHeight(id);
function scene(g, set, variant, f, state, cast) {
  set.draw(g, 'bg', { variant, f, t: f / 30, state }); set.draw(g, 'mid', { variant, f, t: f / 30, state });
  for (const [id, mark, pose, k = 1, dx = 0] of cast) { const m = typeof mark === 'string' ? set.marks[mark] : mark; g.fillStyle = 'rgba(40,25,15,0.22)'; g.beginPath(); g.ellipse(m.x + dx, m.y + 2, 70 * m.s * k, 11 * m.s * k, 0, 0, 7); g.fill(); drawChar(g, id, { x: m.x + dx, y: m.y, scale: scaleOf(id, m.s * k), face: m.face, ...pose }); }
  set.draw(g, 'fg', { variant, f, t: f / 30, state });
}
function labels(g, marks, up = []) {
  g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [name, m] of Object.entries(marks)) {
    g.fillStyle = '#c8321e'; g.beginPath(); g.arc(m.x, m.y, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m.x, m.y, 3, 0, 7); g.fill();
    const t = `${name}  s${m.s}`, w = g.measureText(t).width + 18, y = m.y + (up.includes(name) ? -30 : 32);
    g.fillStyle = 'rgba(32,23,19,0.82)'; g.beginPath(); g.roundRect(m.x - w / 2, y - 15, w, 30, 8); g.fill(); g.fillStyle = '#fff6e0'; g.fillText(t, m.x, y);
  }
}
const save = (c, n) => fs.writeFileSync(here + n, c.toBuffer('image/png'));
const tag = (g, t, x, y) => { g.font = 'bold 20px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; const w = g.measureText(t).width + 16; g.fillStyle = 'rgba(32,23,19,0.82)'; g.beginPath(); g.roundRect(x, y - 14, w, 28, 7); g.fill(); g.fillStyle = '#fff6e0'; g.fillText(t, x + 8, y); };

{ // roman day: c6_s01, a reader between two groups
  const c = createCanvas(1920, 1080), g = c.getContext('2d');
  scene(g, roman, 'day', 40, {}, [['boaz', 'group_L', {}, 1, -70], ['naomi', 'group_L', {}, 1, 80], ['scholar', 'reader_C', {}], ['adam', 'group_R', {}, 1, -80], ['ruth', 'group_R', {}, 1, 70]]);
  labels(g, roman.marks, ['kids_fg', 'servant_R', 'couple_L', 'couple_R']); save(c, 'proof_roman_day.png');
}
{ // roman lamp: c6_s04, the household listening
  const c = createCanvas(1920, 1080), g = c.getContext('2d');
  scene(g, roman, 'lamp', 40, {}, [['scholar', 'reader_C', {}], ['boaz', 'couple_L', {}], ['ruth', 'couple_R', {}], ['naomi', 'servant_R', {}], ['adam', 'kids_fg', {}, 0.6, -50], ['eve', 'kids_fg', {}, 0.6, 50]]);
  labels(g, roman.marks, ['servant_R', 'group_L', 'group_R']); save(c, 'proof_roman_lamp.png');
}
{ // golgotha: rim 1 with Jesus on the mark; insets: rim 0 wide (c6_s07) and the 1.6x close-up window (c6_s08)
  const c = createCanvas(1920, 1080), g = c.getContext('2d');
  scene(g, golgotha, 'dusk', 40, { rim: 1 }, [['jesus', 'hill_C', {}]]); labels(g, golgotha.marks);
  const m = golgotha.marks.hill_C, cx = m.x + 180, cy = m.y - 648 * 0.74;
  g.strokeStyle = 'rgba(255,246,224,0.8)'; g.lineWidth = 3; g.setLineDash([14, 10]); g.strokeRect(cx - 600, cy - 337.5, 1200, 675); g.setLineDash([]); tag(g, 'close-up window, zoom 1.6 (rim 1)', cx - 592, cy - 316);
  const d = createCanvas(1920, 1080), h = d.getContext('2d'); scene(h, golgotha, 'dusk', 40, { rim: 0 }, []);
  g.fillStyle = '#fff6e0'; g.fillRect(1392, 772, 508, 289); g.drawImage(d, 1396, 776, 500, 281); tag(g, 'rim 0, wide (c6_s07)', 1404, 798);
  save(c, 'proof_golgotha.png');
}
{ // stairwell: the whole tall art (1.5x frame height) scaled to fit, with the first and last frames of the tilt outlined
  const c = createCanvas(1920, 1080), g = c.getContext('2d'); g.fillStyle = '#201713'; g.fillRect(0, 0, 1920, 1080);
  const k = 1080 / (1080 + STAIRS.tilt); g.save(); g.translate(960 - 960 * k, STAIRS.tilt * k); g.scale(k, k); g.beginPath(); g.rect(0, -STAIRS.tilt, 1920, 1080 + STAIRS.tilt); g.clip();
  const sm = Object.fromEntries(Object.entries(apartment.marks).filter(([, m]) => m.variant === 'stairwell'));
  scene(g, apartment, 'stairwell', 40, {}, [['ben', { x: 250, y: STAIRS.yAt(250), s: 0.62, face: 'right' }, {}], ['naomi', 'stairs_mid', {}], ['maya', 'landing_top', {}]]); labels(g, sm);
  g.lineWidth = 5; g.setLineDash([20, 12]); g.strokeStyle = '#c8321e'; g.strokeRect(3, 3, 1914, 1074); g.strokeStyle = '#2b6cb0'; g.strokeRect(3, -STAIRS.tilt + 3, 1914, 1074); g.setLineDash([]);
  tag(g, 'frame at tilt 0 (start)', 16, 1050); tag(g, `frame at tilt ${STAIRS.tilt} px up (end)`, 16, -STAIRS.tilt + 30); g.restore();
  save(c, 'proof_stairwell.png');
}

// checks: overscan (bg opaque over the 10% margin and the tilt), determinism (f 37, 900, 37), speed, forbidden calls, apartment regressions
let ok = true;
const md5 = (set, variant, f, state, top = 0) => { const cc = createCanvas(960, 540 + top / 2), gg = cc.getContext('2d'); gg.scale(0.5, 0.5); gg.translate(0, top); for (const l of ['bg', 'mid', 'fg']) set.draw(gg, l, { variant, f, state }); return crypto.createHash('md5').update(cc.toBuffer('image/png')).digest('hex'); };
for (const [set, variant, state, top] of [[roman, 'day', {}, 0], [roman, 'lamp', {}, 0], [golgotha, 'dusk', { rim: 0.6 }, 0], [apartment, 'stairwell', {}, STAIRS.tilt + 54]]) {
  const c = createCanvas(2304, 1296 + top), g = c.getContext('2d'); g.translate(192, 108 + top); set.draw(g, 'bg', { variant, f: 12, state });
  const d = g.getImageData(0, 0, 2304, 1296 + top).data; let holes = 0; for (let i = 3; i < d.length; i += 4) if (d[i] !== 255) holes++;
  const a = md5(set, variant, 37, state, top), b = md5(set, variant, 900, state, top), a2 = md5(set, variant, 37, state, top), t0 = performance.now();
  for (const l of ['bg', 'mid', 'fg']) set.draw(createCanvas(1920, 1080).getContext('2d'), l, { variant, f: 5, state });
  const good = holes === 0 && a === a2 && a !== b; ok &&= good;
  console.log(`${set.name}/${variant}: bg holes ${holes}, deterministic ${a === a2}, animates ${a !== b}, ${(performance.now() - t0).toFixed(0)} ms/frame ${good ? 'OK' : 'FAIL'}`);
}
for (const n of ['roman_house.mjs', 'golgotha.mjs', 'apartment.mjs']) { const src = fs.readFileSync(here + n, 'utf8'); const bad = new RegExp(['Math\\.ran' + 'dom', 'Da' + 'te\\b', 'shadow' + 'Blur', '\\.filter\\s*='].join('|')).test(src); ok &&= !bad; console.log(`${n}: forbidden calls ${bad ? 'FOUND' : 'none'}`); }
if (process.argv[2]) {
  const orig = (await import(pathToFileURL(process.argv[2]).href)).default;
  for (const v of ['evening', 'night']) { const same = md5(orig, v, 37, { notes: 9 }) === md5(apartment, v, 37, { notes: 9 }); ok &&= same; console.log(`apartment/${v}: unchanged ${same}`); }
  const mk = Object.keys(orig.marks).every((k2) => JSON.stringify(orig.marks[k2]) === JSON.stringify(apartment.marks[k2])); ok &&= mk; console.log(`apartment marks: originals intact ${mk}`);
}
console.log(ok ? 'ALL CHECKS OK' : 'CHECKS FAILED'); process.exitCode = ok ? 0 : 1;
