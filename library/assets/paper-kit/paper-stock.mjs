// Canvas 2D. The pattern follows the piece's local transform, including rotation.
// Use a stable seed per stock/shape. Coordinates are in final-frame pixels.
function generator(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeTile(ctx, size) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(size, size);
  if (typeof document !== 'undefined') {
    const tile = document.createElement('canvas');
    tile.width = tile.height = size;
    return tile;
  }
  return new ctx.canvas.constructor(size, size);
}

export function makeStock(ctx, color, seed = 1) {
  const size = 256;
  const tile = makeTile(ctx, size);
  const ink = tile.getContext('2d');
  const random = generator(seed);
  ink.fillStyle = color;
  ink.fillRect(0, 0, size, size);
  for (let i = 0; i < 8100; i++) {
    const x = random() * size;
    const y = random() * size;
    ink.fillStyle = random() < 0.51 ? 'rgba(254,247,223,.085)' : 'rgba(12,17,23,.086)';
    ink.fillRect(x, y, 0.6 + random() * 1.9, 0.4 + random() * 1.1);
  }
  for (let i = 0; i < 310; i++) {
    const x = random() * size;
    const y = random() * size;
    ink.strokeStyle = random() < 0.56 ? 'rgba(255,247,221,.15)' : 'rgba(22,25,27,.09)';
    ink.lineWidth = 0.5 + random() * 0.65;
    ink.beginPath();
    ink.moveTo(x, y);
    ink.quadraticCurveTo(x + 1.4, y - 0.6, x + 1.5 + random() * 5, y - 1 + random() * 2);
    ink.stroke();
  }
  return ctx.createPattern(tile, 'repeat');
}

export function tornPolygon(ctx, vertices, seed = 1, amplitude = 2) {
  const random = generator(seed);
  ctx.beginPath();
  ctx.moveTo(...vertices[0]);
  for (let i = 0; i < vertices.length; i++) {
    const [x, y] = vertices[i];
    const [endX, endY] = vertices[(i + 1) % vertices.length];
    const dx = endX - x;
    const dy = endY - y;
    const length = Math.hypot(dx, dy);
    const samples = Math.ceil(length / 6);
    for (let n = 1; n < samples; n++) {
      const along = n / samples;
      const lift = (random() * 2 - 1) * amplitude;
      ctx.lineTo(x + dx * along - dy / length * lift, y + dy * along + dx / length * lift);
    }
    ctx.lineTo(endX, endY);
  }
  ctx.closePath();
}

export function layPaper(ctx, path, stock, lift = 6) {
  ctx.save();
  ctx.fillStyle = stock;
  ctx.shadowColor = 'rgba(13,19,23,.31)';
  ctx.shadowOffsetX = lift * 0.55;
  ctx.shadowOffsetY = lift;
  ctx.shadowBlur = lift * 0.65;
  path(ctx);
  ctx.fill();
  ctx.restore();
}

export function draw(ctx, t, params = {}) {
  const { vertices, stock, seed = 1, lift = 6, amplitude = 2 } = params;
  if (!vertices?.length || !stock) return;
  layPaper(ctx, c => tornPolygon(c, vertices, seed, amplitude), stock, lift);
}

export function preview(ctx) {
  const stock = makeStock(ctx, '#405562', 37);
  draw(ctx, 0, {stock, vertices: [[20, 30], [210, 26], [200, 178], [26, 190]], seed: 29});
}
