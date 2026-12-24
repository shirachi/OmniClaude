// @reel stone-broke-pieces
// dhiban-shape.mjs: the ONE shared shape of the black stone and its paper copy (owner: lead). Stone, paper and pieces import it, so letters, cracks and tears always agree. Pure, node-safe.
// Face coordinates: x -W/2..W/2 (screen right +), y 0..H (up), metres. The stone's front face looks to +z.
export const STONE = { W: 0.72, H: 1.08, D: 0.2, U: 0.04, NX: 18, NY: 27, PLINTH: 0 };   // U = stone voxel; NX x NY cells on the face
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** rounded top: is the point (x, y) of the face inside the slab? */
export const inStone = (x, y) => { const { W, H } = STONE, r = W / 2, cy = H - r * 0.8; if (y < 0 || Math.abs(x) > r) return false; return y <= cy || (x / r) ** 2 + ((y - cy) / (H - cy)) ** 2 <= 1.02; };
/** Incised marks: PLAIN strokes, never a readable or fake alphabet. [{ x, y, w, h, a (rad), row }] centre + size in face metres. 12 rows. */
export const MARKS = (() => { const L = [], rows = 12, y0 = 0.13, dy = 0.072; for (let r = 0; r < rows; r++) { const y = STONE.H - 0.16 - r * dy; if (y < y0) break; let x = -0.29, i = 0; while (x < 0.28) { const s = hash(r * 31 + i * 7.3), t = hash(r * 17 + i * 3.1 + 5); if (s > 0.13 && inStone(x * 1.16, y + 0.03)) { L.push({ x, y, w: 0.009, h: 0.03 + 0.014 * t, a: (s - 0.5) * 1.5, row: r }); if (t > 0.4) L.push({ x: x + 0.004, y: y + (t - 0.7) * 0.03, w: 0.024, h: 0.008, a: (t - 0.5) * 0.9, row: r }); } x += 0.034 + 0.012 * t; i++; } } return L; })();
const near = (pts, x, y, wob) => { let b = 0, d = 1e9; pts.forEach(([a, c], i) => { const q = (x - a) ** 2 + (y - c) ** 2 + wob * (hash(Math.round(x * 50) * 3.7 + Math.round(y * 50) * 9.1 + i) - 0.5); if (q < d) { d = q; b = i; } }); return b; };
/** Nine stone pieces. Piece 0 is the big middle one. pieceOf(x, y) -> index. Cracks run where two neighbouring cells differ. */
export const PIECES = [[0.0, 0.52], [-0.24, 0.93], [0.13, 0.95], [0.29, 0.7], [-0.29, 0.6], [-0.26, 0.25], [0.02, 0.17], [0.28, 0.36], [0.3, 0.06]];
export const pieceOf = (x, y) => near(PIECES, x, y, 0.006);
/** Seven paper scraps (the rider tears it off in seven). The paper covers the whole face: rectangle PAPER.w x PAPER.h, bottom at PAPER.y0. */
export const PAPER = { w: 0.68, h: 0.94, y0: 0.09, U: 0.02 };
export const SCRAPS = [[-0.2, 0.86], [0.17, 0.87], [-0.2, 0.6], [0.18, 0.55], [-0.02, 0.36], [-0.23, 0.2], [0.22, 0.2]];
export const scrapOf = (x, y) => near(SCRAPS, x, y, 0.004);
