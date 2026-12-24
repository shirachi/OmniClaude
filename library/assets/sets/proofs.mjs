// proofs.mjs: renders proof_eden.png and proof_apartment.png (marks labelled, two cast figures on marks) and runs set checks.
//   node library/assets/sets/proofs.mjs [--sheet <png>]   (--sheet: contact sheet of the other variants)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { drawChar, charHeight } from '../cast-layered/rig2.mjs';
import eden, { birdPair, deerPair } from './eden.mjs';
import apartment from './apartment.mjs';

const here = fileURLToPath(new URL('./', import.meta.url));
const scaleOf = (id, s) => (s * 648) / charHeight(id);
function scene(g, set, variant, f, state, cast, extra) {
  set.draw(g, 'bg', { variant, f, t: f / 30, state }); set.draw(g, 'mid', { variant, f, t: f / 30, state });
  extra?.(g);
  for (const [id, mark, pose] of cast) { const m = set.marks[mark]; g.fillStyle = 'rgba(40,25,15,0.22)'; g.beginPath(); g.ellipse(m.x, m.y + 2, 70 * m.s, 11 * m.s, 0, 0, 7); g.fill(); drawChar(g, id, { x: m.x, y: m.y, scale: scaleOf(id, m.s), face: m.face, ...pose }); }
  set.draw(g, 'fg', { variant, f, t: f / 30, state });
}
function labels(g, set, up = []) {
  g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [name, m] of Object.entries(set.marks)) {
    g.fillStyle = '#c8321e'; g.beginPath(); g.arc(m.x, m.y, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m.x, m.y, 3, 0, 7); g.fill();
    const t = `${name}  s${m.s}`, w = g.measureText(t).width + 18, y = m.y + (name === 'tree_R' ? -92 : up.includes(name) ? -30 : 32);
    g.fillStyle = 'rgba(32,23,19,0.82)'; g.beginPath(); g.roundRect(m.x - w / 2, y - 15, w, 30, 8); g.fill(); g.fillStyle = '#fff6e0'; g.fillText(t, m.x, y);
  }
}
function proof(file, set, variant, state, cast, up, extra) {
  const c = createCanvas(1920, 1080), g = c.getContext('2d'); scene(g, set, variant, 40, state, cast, extra); labels(g, set, up);
  fs.writeFileSync(file, c.toBuffer('image/png'));
}
const edenExtra = (g) => { const m = eden.marks.tree_R; birdPair(g, m.x, m.y, 1.1, { f: 40 }); deerPair(g, 150, 668, 0.62, { f: 40, start: -60, dur: 240, to: 800 }); };
proof(`${here}proof_eden.png`, eden, 'day', {}, [['adam', 'river_L', {}], ['eve', 'river_R', {}]], ['tree_R', 'sink_R'], edenExtra);
proof(`${here}proof_apartment.png`, apartment, 'evening', { notes: 14 }, [['ben', 'door_L', {}], ['maya', 'fridge_R', { arms: { R: 'raise' } }]], ['sink_R', 'couch_C'], null);

// checks: overscan (bg opaque over the 10% margin), determinism (f 37, 900, 37), no forbidden calls
let ok = true;
for (const set of [eden, apartment]) for (const variant of set.variants) {
  const c = createCanvas(2304, 1296), g = c.getContext('2d'); g.translate(192, 108); set.draw(g, 'bg', { variant, f: 12, state: {} });
  const d = g.getImageData(0, 0, 2304, 1296).data; let holes = 0; for (let i = 3; i < d.length; i += 4) if (d[i] !== 255) holes++;
  const h = (f) => { const cc = createCanvas(960, 540), gg = cc.getContext('2d'); gg.scale(0.5, 0.5); for (const l of ['bg', 'mid', 'fg']) set.draw(gg, l, { variant, f, state: { notes: 9, glint: 0.5 } }); return crypto.createHash('md5').update(cc.toBuffer('image/png')).digest('hex'); };
  const a = h(37), b = h(900), a2 = h(37), t0 = performance.now(); for (const l of ['bg', 'mid', 'fg']) set.draw(createCanvas(1920, 1080).getContext('2d'), l, { variant, f: 5, state: { notes: 30 } });
  const good = holes === 0 && a === a2 && a !== b; ok &&= good;
  console.log(`${set.name}/${variant}: bg holes ${holes}, deterministic ${a === a2}, animates ${a !== b}, ${(performance.now() - t0).toFixed(0)} ms/frame ${good ? 'OK' : 'FAIL'}`);
}
for (const n of ['eden.mjs', 'apartment.mjs']) { const src = fs.readFileSync(here + n, 'utf8'); const bad = /Math\.random|Date\b|shadowBlur|\.filter\s*=/.test(src); ok &&= !bad; console.log(`${n}: forbidden calls ${bad ? 'FOUND' : 'none'}`); }
const si = process.argv.indexOf('--sheet');
if (si > 0) {
  const c = createCanvas(1920, 1080), g = c.getContext('2d');
  const cell = (i, fn) => { g.save(); g.translate((i % 2) * 960, Math.floor(i / 2) * 540); g.beginPath(); g.rect(0, 0, 960, 540); g.clip(); g.scale(0.5, 0.5); fn(); g.restore(); };
  cell(0, () => scene(g, eden, 'dusk', 70, {}, [['adam', 'river_L', {}], ['eve', 'river_C', {}]], (gg) => birdPair(gg, eden.marks.tree_R.x, eden.marks.tree_R.y, 1.1, { f: 70, start: 50 })));
  cell(1, () => scene(g, eden, 'echo', 70, { glint: 1 }, [['adam', 'tree_L', {}], ['eve', 'bush_fg', {}], ['adam', 'path_far', {}]], (gg) => deerPair(gg, 1900, 668, 0.62, { f: 70, start: 0, dur: 240, to: 1100 })));
  cell(2, () => scene(g, apartment, 'night', 70, { notes: 30 }, [['ben', 'counter_L', {}], ['maya', 'counter_R', {}]]));
  cell(3, () => scene(g, apartment, 'evening', 70, { notes: 3, cabinet: false, lamp: false }, [['ben', 'couch_C', {}], ['maya', 'sink_R', {}]]));
  fs.writeFileSync(process.argv[si + 1], c.toBuffer('image/png'));
}
console.log(ok ? 'ALL CHECKS OK' : 'CHECKS FAILED'); process.exitCode = ok ? 0 : 1;
