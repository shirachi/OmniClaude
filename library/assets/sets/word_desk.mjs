// word_desk: the Scholar's study (docs/longform.md §6 set interface). Variants: day, dark (lamp off).
// state: { tiles: ['blank'|'glow'|'gold'|'hidden' x7] (default all blank), tilesIn: frame the tiles fade in from (omit = already there),
//          arches: true (garden arch left of the rail, feast arch right), panel: 'sides' (ark, tabernacle, temple icons), panelStart, panelStep, lamp: bool }
import { draw as lamp } from '../props/desk_lamp.mjs';
const W = 1920, H = 1080, FLOOR = 800, TILE = 100, GAP = 30, RAIL_Y = 168, RAIL_X0 = 740;
const clamp = (v) => Math.max(0, Math.min(1, v));
export const tileX = (i) => RAIL_X0 + i * (TILE + GAP) + TILE / 2;
function arch(c, x, y, kind, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.strokeStyle = '#7a5a3a'; c.lineWidth = 6; c.lineCap = 'round'; c.fillStyle = kind === 'garden' ? '#dfe8c8' : '#f4dcc0';
  c.beginPath(); c.moveTo(-62, 78); c.lineTo(-62, -20); c.arc(0, -20, 62, Math.PI, 0); c.lineTo(62, 78); c.closePath(); c.fill(); c.stroke();
  if (kind === 'garden') { c.fillStyle = '#6f8f3e'; c.beginPath(); c.arc(0, -8, 34, 0, 6.2832); c.fill(); c.strokeStyle = '#6b4a2c'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, 72); c.stroke(); c.fillStyle = '#c8553d'; for (const [dx, dy] of [[-14, -14], [12, -2], [-2, 8]]) { c.beginPath(); c.arc(dx, dy - 4, 5, 0, 6.2832); c.fill(); } }
  else { c.fillStyle = '#a8321e'; c.fillRect(-46, 30, 92, 10); c.strokeStyle = '#7a5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-36, 40); c.lineTo(-36, 74); c.moveTo(36, 40); c.lineTo(36, 74); c.stroke(); c.fillStyle = '#e8a23a'; for (const dx of [-24, 24]) { c.beginPath(); c.moveTo(dx - 9, 6); c.lineTo(dx + 9, 6); c.lineTo(dx + 5, 30); c.lineTo(dx - 5, 30); c.fill(); } c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(0, -34, 9, 0, 6.2832); c.fill(); }
  c.restore();
}
function icon(c, x, y, kind, hi) {
  c.save(); c.translate(x, y); c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#5b4636'; c.beginPath();
  if (kind === 0) { c.moveTo(-60, 0); c.quadraticCurveTo(0, 46, 60, 0); c.closePath(); c.rect(-34, -34, 68, 34); c.moveTo(-40, -34); c.lineTo(0, -58); c.lineTo(40, -34); }
  else if (kind === 1) { c.moveTo(-58, 36); c.lineTo(-58, -20); c.lineTo(0, -50); c.lineTo(58, -20); c.lineTo(58, 36); c.closePath(); c.moveTo(-14, 36); c.lineTo(-14, -6); c.lineTo(14, -6); c.lineTo(14, 36); }
  else { c.rect(-56, -22, 112, 58); c.moveTo(-66, -22); c.lineTo(0, -58); c.lineTo(66, -22); c.closePath(); for (const dx of [-30, 0, 30]) { c.moveTo(dx, -12); c.lineTo(dx, 36); } }
  c.stroke();
  if (hi) { c.strokeStyle = '#e8a23a'; c.lineWidth = 11; c.beginPath(); if (kind === 0) { c.moveTo(60, 0); c.quadraticCurveTo(34, 30, 4, 22); } else if (kind === 1) { c.moveTo(58, -20); c.lineTo(58, 36); } else { c.moveTo(56, -22); c.lineTo(56, 36); } c.stroke(); }
  c.restore();
}
export default {
  name: 'word_desk', variants: ['day', 'dark'],
  marks: {
    desk_L: { x: 560, y: 850, s: 1.1, face: 'right' },      // Scholar, left third
    card_R: { x: 1440, y: 480 },                           // word card centre, right third
    card_C: { x: 960, y: 520 },                            // chapter opener card
    rail: { x: 1000, y: 822, s: 0.72, face: 'right' },      // standing under the rail (wide)
    rail_cu: { x: 1000, y: 850, s: 1, face: 'left' },      // the same spot staged for the close-up
    panel: { x: 1000, y: 470 },                             // wall plate for small illustrations
    shelf: { x: 210, y: 330 },
  },
  tileX, railY: RAIL_Y,
  draw(c, layer, { variant = 'day', f = 0, state = {} } = {}) {
    const dark = variant === 'dark', lampOn = state.lamp ?? !dark;
    if (layer === 'bg') {
      const g = c.createLinearGradient(0, -108, 0, FLOOR); g.addColorStop(0, dark ? '#3a3340' : '#f3e7cf'); g.addColorStop(1, dark ? '#2b2632' : '#e7d6b6'); c.fillStyle = g; c.fillRect(-W * 0.1, -H * 0.1, W * 1.2, FLOOR + H * 0.1);
      c.fillStyle = dark ? 'rgba(255,255,255,0.03)' : 'rgba(150,110,60,0.07)'; for (let x = -180; x < W * 1.1; x += 120) c.fillRect(x, -H * 0.1, 3, FLOOR + H * 0.1); // wall boards
      c.fillStyle = dark ? '#241f29' : '#c9a777'; c.fillRect(-W * 0.1, FLOOR - 26, W * 1.2, 26);
      c.fillStyle = dark ? 'rgba(255,255,255,0.03)' : 'rgba(150,110,60,0.09)'; c.fillRect(-W * 0.1, 596, W * 1.2, FLOOR - 26 - 596); c.fillStyle = dark ? '#3a3142' : '#d3b78c'; c.fillRect(-W * 0.1, 588, W * 1.2, 9); // dado panelling
      return;
    }
    if (layer === 'mid') {
      const g = c.createLinearGradient(0, FLOOR, 0, H * 1.1); g.addColorStop(0, dark ? '#3b2f2a' : '#b98a5e'); g.addColorStop(1, dark ? '#2a211e' : '#9c6f48'); c.fillStyle = g; c.fillRect(-W * 0.1, FLOOR, W * 1.2, H * 0.4);
      c.fillStyle = 'rgba(60,35,15,0.14)'; for (let i = 1; i < 5; i++) c.fillRect(-W * 0.1, FLOOR + i * i * 16, W * 1.2, 3);
      // shelf with books (left wall)
      c.fillStyle = '#8a6240'; c.fillRect(40, 338, 330, 14); c.fillRect(40, 208, 330, 12);
      const cols = ['#a8321e', '#3f6c8c', '#d9b25f', '#6b7f4a', '#7a4a6a', '#c98a4a'];
      for (let i = 0; i < 9; i++) { const h = 84 + ((i * 37) % 30), w = 26 + ((i * 13) % 10); c.fillStyle = cols[i % 6]; c.fillRect(58 + i * 33, 338 - h, w, h); }
      for (let i = 0; i < 6; i++) { const h = 70 + ((i * 29) % 26); c.fillStyle = cols[(i + 3) % 6]; c.fillRect(70 + i * 36, 208 - h, 28, h); }
      // the rail: a thin moulding with seven tiles
      const tiles = state.tiles ?? [], aIn = state.tilesIn == null ? 1 : clamp((f - state.tilesIn) / 24);
      c.fillStyle = dark ? '#55495a' : '#a98658'; c.fillRect(RAIL_X0 - 60, RAIL_Y + TILE / 2 + 10, 7 * TILE + 6 * GAP + 120, 8);
      for (let i = 0; i < 7; i++) {
        let st = tiles[i] ?? 'blank'; if (st === 'hidden') continue; const turn = i === 0 ? (st === 'gold' ? state.goldAt : st === 'glow' ? state.glowAt : null) : null, tk = turn == null ? 1 : clamp((f - turn) / 12); if (tk <= 0) st = st === 'gold' ? 'glow' : 'blank';
        const x = tileX(i), k = clamp((f - (state.tilesIn ?? -99) - i * 4) / 14), pulse = 0.5 + 0.5 * Math.sin(f / 14);
        c.save(); c.globalAlpha = aIn * (state.tilesIn == null ? 1 : k); c.translate(x, RAIL_Y); if (tk > 0 && tk < 1) { const p = 1 + 0.14 * Math.sin(tk * Math.PI); c.scale(p, p); }
        if (st !== 'blank') { c.save(); c.globalCompositeOperation = 'lighter'; const r = 120 + 14 * pulse, gg = c.createRadialGradient(0, 0, 20, 0, 0, r); gg.addColorStop(0, `rgba(255,205,100,${st === 'gold' ? 0.55 : 0.3 + 0.2 * pulse})`); gg.addColorStop(1, 'rgba(255,205,100,0)'); c.fillStyle = gg; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
        c.fillStyle = 'rgba(40,25,10,0.18)'; c.beginPath(); c.roundRect(-TILE / 2 + 3, -TILE / 2 + 6, TILE, TILE, 14); c.fill();
        c.fillStyle = st === 'gold' ? '#f0bd4f' : st === 'glow' ? '#f6e3b0' : dark ? '#6a5f6e' : '#f7f0df'; c.beginPath(); c.roundRect(-TILE / 2, -TILE / 2, TILE, TILE, 14); c.fill();
        c.strokeStyle = st === 'blank' ? (dark ? '#857a88' : '#c8b48c') : '#c98a2a'; c.lineWidth = 4; c.stroke();
        c.restore();
      }
      if (state.arches) { const a = state.archesIn == null ? 1 : clamp((f - state.archesIn) / 18); arch(c, RAIL_X0 - 150, RAIL_Y + 6, 'garden', a); arch(c, RAIL_X0 + 7 * TILE + 6 * GAP + 150, RAIL_Y + 6, 'feast', a); }
      if (state.panel === 'sides' && f >= (state.panelStart ?? 0)) { // the plate arrives with its first icon, never as an empty plate
        c.save(); c.globalAlpha = clamp((f - (state.panelStart ?? 0) + 1) / 8);
        const hi = Math.floor((f - (state.panelStart ?? 0)) / (state.panelStep ?? 90));
        c.fillStyle = '#f7f0df'; c.strokeStyle = '#c8b48c'; c.lineWidth = 4; c.beginPath(); c.roundRect(1000 - 215, 470 - 100, 430, 200, 18); c.fill(); c.stroke();
        for (let i = 0; i < 3; i++) if (hi >= i) c.save(), c.translate(1000 + (i - 1) * 138, 478), c.scale(0.84, 0.84), icon(c, 0, 0, i, hi === i || hi > 2), c.restore();
        c.restore();
      }
      // dressing: rug under the host, a plant by the right wall, a framed map over the desk
      c.fillStyle = dark ? 'rgba(90,40,40,0.35)' : 'rgba(168,50,30,0.30)'; c.beginPath(); c.ellipse(700, 884, 520, 44, 0, 0, 6.2832); c.fill(); c.strokeStyle = dark ? 'rgba(200,170,120,0.2)' : 'rgba(245,225,180,0.55)'; c.lineWidth = 5; c.beginPath(); c.ellipse(700, 884, 480, 34, 0, 0, 6.2832); c.stroke();
      c.fillStyle = '#8a5a3a'; c.beginPath(); c.moveTo(1808, 720); c.lineTo(1888, 720); c.lineTo(1876, 800); c.lineTo(1820, 800); c.fill(); c.fillStyle = dark ? '#3f5a3a' : '#6f8f3e';
      for (const [dx, dy, r, rot] of [[-34, -70, 62, -0.5], [30, -84, 66, 0.45], [-4, -120, 70, 0], [-52, -24, 44, -1], [50, -30, 44, 1]]) { c.beginPath(); c.ellipse(1848 + dx, 720 + dy, r * 0.42, r, rot, 0, 6.2832); c.fill(); }
      c.save(); c.translate(176, -14); c.fillStyle = '#7a5a3a'; c.fillRect(96, 400, 150, 112); c.fillStyle = dark ? '#57506a' : '#e9dcb8'; c.fillRect(104, 408, 134, 96); c.strokeStyle = '#a8866a'; c.lineWidth = 3; c.beginPath(); c.moveTo(116, 470); c.quadraticCurveTo(150, 430, 176, 462); c.quadraticCurveTo(200, 490, 226, 440); c.stroke(); c.fillStyle = '#a8321e'; c.beginPath(); c.arc(176, 462, 5, 0, 6.2832); c.fill(); c.restore();
      // desk (fully in frame, left of the Scholar's mark): top, drawer front, legs; books, an open scroll, an ink pot with a quill, the lamp
      const dk = dark ? '#33271f' : '#6a472c', dt = dark ? '#3d2f27' : '#7c5536';
      c.fillStyle = dk; c.fillRect(122, 634, 22, 176); c.fillRect(404, 634, 22, 176); c.fillRect(122, 634, 304, 86); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(122, 634, 304, 10); c.fillRect(144, 720, 260, 6);
      c.fillStyle = dt; c.beginPath(); c.roundRect(104, 610, 340, 24, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 3; c.strokeRect(150, 654, 248, 50); c.fillStyle = '#e2b04a'; c.beginPath(); c.arc(274, 679, 7, 0, 6.2832); c.fill();
      for (const [i, col] of ['#3f6c8c', '#a8321e', '#d9b25f'].entries()) { c.fillStyle = col; c.fillRect(300 + i * 5, 596 - i * 15, 104 - i * 9, 14); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(304 + i * 5, 600 - i * 15, 3, 6); }
      c.fillStyle = '#f5eedc'; c.beginPath(); c.roundRect(228, 601, 62, 9, 3); c.fill(); c.beginPath(); c.arc(228, 603, 8, 0, 6.2832); c.arc(290, 603, 8, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(90,60,40,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(238, 605); c.lineTo(282, 605); c.stroke();
      c.fillStyle = '#2b2a35'; c.beginPath(); c.roundRect(414, 590, 22, 20, 4); c.fill(); c.strokeStyle = '#f5eedc'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(425, 592); c.quadraticCurveTo(436, 560, 452, 540); c.stroke();
      lamp(c, 166, 612, 1, { on: lampOn, f });
      return;
    }
    if (layer === 'fg' && dark) { c.fillStyle = 'rgba(20,14,30,0.25)'; c.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H * 1.2); }
  },
};
