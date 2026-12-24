// Studio: loads a reel and renders any frame as a pure function of its frame number.
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { ROOT, reelDir, readJSON, listFiles, fileUrl, sha1 } from './paths.mjs';
import * as M from './math.mjs';
import { normalizeTimeline, resolveFrame, cameraAt, rewindSource, designSize } from './timeline.mjs';
import { loadFonts, drawKinetic, drawCaptions, drawLabels, toDesignBox, LayoutLog, family } from './text.mjs';
import { drawHud } from './pixelfont.mjs';
import { shapes, sprites, emit } from './draw.mjs';
import { fx, applyStack, eventAccents } from './fx.mjs';
import { transition } from './transitions.mjs';

const DEFAULT_PARALLAX = { bg: 0.3, mid: 0.7, fg: 1.2, ui: 0 };

export async function loadReel(slug) {
  const dir = reelDir(slug);
  const tl = normalizeTimeline(readJSON(`${dir}/timeline.json`));
  const style = readJSON(`${dir}/bible/style.json`, {});
  const chars = readJSON(`${dir}/bible/characters.json`, {});
  const lookdev = readJSON(`${dir}/lookdev.json`, { shots: {}, event_fx: {} });
  loadFonts([`${dir}/assets/fonts`]);
  const assets = {}, custom = {}, scenes = {};
  // shared library assets first (bible/style.json "lib": ["pixel-kit/sprites"]), then the reel's own assets override by name
  const libFiles = (style.lib ?? []).map((id) => `${ROOT}/library/assets/${id}.mjs`);
  for (const f of libFiles) { if (!fs.existsSync(f)) throw new Error(`library asset not found: ${f}`); assets[path.basename(f, '.mjs')] = await import(fileUrl(f)); }
  for (const f of listFiles(`${dir}/assets`)) assets[path.basename(f, '.mjs')] = await import(fileUrl(f));
  for (const f of listFiles(`${dir}/fx`)) custom[path.basename(f, '.mjs')] = await import(fileUrl(f));
  const missing = [];
  for (const s of tl.shots) {
    const file = `${dir}/scenes/${s.scene ?? s.id}.mjs`;
    if (fs.existsSync(file)) scenes[s.id] = { mod: await import(fileUrl(file)), file };
    else missing.push(s.id);
  }
  return { slug, dir, tl, style, chars, lookdev, assets, custom, scenes, missing, libFiles };
}

// Content hashes for the segment cache.
export function engineHash() {
  const files = [...listFiles(`${ROOT}/engine/lib`), `${ROOT}/engine/render.mjs`];
  return sha1(files.map((f) => fs.readFileSync(f, 'utf8')).join('\n'));
}
export function reelStaticHash(R) {
  const parts = [];
  for (const p of ['bible/style.json', 'bible/characters.json', 'lookdev.json']) { const f = `${R.dir}/${p}`; if (fs.existsSync(f)) parts.push(fs.readFileSync(f, 'utf8')); }
  // shared scene helpers (scenes/_*.mjs) affect every segment that imports them
  const own = new Set(R.tl.shots.map((s) => `${s.scene ?? s.id}.mjs`));
  const helpers = listFiles(`${R.dir}/scenes`).filter((f) => !own.has(path.basename(f)));
  const libDirs = [...new Set((R.libFiles ?? []).map((f) => path.dirname(f)))]; // a kit module may import its siblings
  for (const f of [...libDirs.flatMap((d) => listFiles(d)), ...listFiles(`${R.dir}/assets`), ...listFiles(`${R.dir}/fx`), ...helpers]) parts.push(f, fs.readFileSync(f, 'utf8'));
  // PNG sprite sheets (pixel-kit/sheet.mjs: assets/sprites/** third-party, assets/own/** made for the reel): hash their bytes so an edited sprite re-renders
  const spr = `${R.dir}/assets`;
  if (fs.existsSync(spr)) for (const f of fs.readdirSync(spr, { recursive: true }).map(String).filter((n) => /\.png$/i.test(n)).sort()) parts.push(f, sha1(fs.readFileSync(path.join(spr, f))));
  return sha1(parts.join('\n'));
}
export const sceneHash = (R, id) => (R.scenes[id] ? sha1(fs.readFileSync(R.scenes[id].file, 'utf8')) : 'missing');

export class Renderer {
  constructor(R, W, H) {
    this.R = R; this.W = W; this.H = H; [this.DW, this.DH] = designSize(R.tl); this.scale = W / this.DW;
    const mk = () => createCanvas(W, H);
    this.cA = mk(); this.cB = mk(); this.comp = mk(); this.out = mk(); this.tmp = mk(); this.mb = mk();
    this.fq = 3; this.fa = createCanvas(Math.ceil(W / 3), Math.ceil(H / 3)); this.fb = createCanvas(Math.ceil(W / 3), Math.ceil(H / 3)); // 1/3-res buffers for focus blur
    this.hits = new Map(); // id → [frames]
    this.layout = new LayoutLog(R.style.safe, this.DW, this.DH, R.tl.profile === 'longform');
    this.evById = Object.fromEntries(R.tl.events.map((e) => [e.id, e]));
  }
  hit(id, F) {
    if (!this.hits.has(id)) this.hits.set(id, []);
    const a = this.hits.get(id);
    if (!a.includes(F)) a.push(F);
  }

  makeApi(ctx, shot, F, f, fo = f) {
    // timeline.time_scale: scenes run in story time (f = output-local / ts, api.shot frames / ts);
    // camera, captions, transitions and events stay in output frames.
    const R = this.R, self = this, s = this.scale, style = R.style, ts = R.tl.time_scale ?? 1, real = shot;
    shot = this.storyShot(shot, ts);
    const par = { ...DEFAULT_PARALLAX, ...(style.depth?.parallax ?? {}) };
    const cam = cameraAt(real, fo);
    const swayAmp = (style.depth?.sway ?? 0.003) * this.DW;
    cam.x += M.noise1(F / 70, 101) * swayAmp; cam.y += M.noise1(F / 83, 202) * swayAmp;
    const api = {
      F, f, shot, timeline: R.tl, W: self.DW, H: self.DH, scale: s,
      style, palette: style.palette ?? {}, characters: R.chars, assets: R.assets, lookdev: R.lookdev,
      ease: M.ease, getEase: M.getEase, clamp: M.clamp, lerp: M.lerp, lerpColor: M.lerpColor, rgba: M.rgba,
      hash: M.hash, noise1: M.noise1, noise2: M.noise2, spring: M.spring,
      tween: (from, to, f0, f1, e) => M.tweenAt(f, from, to, f0, f1, e),
      camera: cam,
      // Layer with parallax: draws fn(ctx) in world space seen through the camera.
      layer(name, fn) {
        const k = par[name] ?? 1;
        const z = (1 + (cam.zoom - 1) * k) * (1 + (cam.dolly ?? 0) * ((par.mid ?? 0.7) - k)); // dolly_zoom: bg swells, fg recedes
        const place = (c) => { c.translate(self.DW / 2, self.DH / 2); c.rotate(((cam.rot * k) * Math.PI) / 180); c.scale(z, z); c.translate(-self.DW / 2 - cam.x * k, -self.DH / 2 - cam.y * k); };
        const blur = cam.focus?.[name] ?? 0; // rack_focus / focus presets
        if (blur > 0.3) {
          // draw the layer once into a 1/3-res buffer, blur that, composite: ~constant cost instead of a blur per shape
          const q = self.fq, ax = self.fa.getContext('2d'), bx = self.fb.getContext('2d'), base = ctx.getTransform();
          ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, self.fa.width, self.fa.height);
          ax.setTransform(base.a / q, base.b / q, base.c / q, base.d / q, base.e / q, base.f / q);
          place(ax); fn(ax);
          bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, self.fb.width, self.fb.height);
          bx.filter = `blur(${Math.max(0.5, (blur * s) / q).toFixed(2)}px)`; bx.drawImage(self.fa, 0, 0); bx.filter = 'none';
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(self.fb, 0, 0, self.fb.width * q, self.fb.height * q); ctx.restore();
          return;
        }
        ctx.save();
        const pxBase = ctx.getTransform();
        place(ctx);
        ctx.__pxBase = pxBase; // pixel-kit pixelLayer applies the camera inside its low-res buffer (grid stays square)
        try { fn(ctx); } finally { ctx.__pxBase = null; }
        ctx.restore();
      },
      text(o) {
        const r = drawKinetic(ctx, f, { font: style.type?.display?.family, color: style.palette?.text, hlColor: style.palette?.accent, bg: style.palette?.bg, ...o });
        if (!o.decor && !self._subFrame) self.layout.add(toDesignBox(ctx, r.box.x, r.box.y, r.box.w, r.box.h, s), { text: o.text, contrast: r.contrast, visible: r.visible, allowOutside: o.allowOutside });
        return r;
      },
      font: (name) => family(name),
      shapes, sprites,
      particles: { emit: (o) => emit(ctx, f, o) },
      fx: Object.fromEntries(Object.entries(fx).map(([k, fn]) => [k, (p = {}) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(ctx, F, p, self.env()); ctx.restore(); }])),
      transition,
      hit: (id) => self.hit(id, F),
      event: (id) => self.evById[id],
      since: (id) => { const e = self.evById[id]; if (!e) throw new Error(`unknown event ${id}`); return (F - e.frame) / ts; },
      // Local frame of an event (relative to this shot).
      at: (id) => { const e = self.evById[id]; if (!e) throw new Error(`unknown event ${id}`); return (e.frame - real.start) / ts; },
      // Motion blur: average `samples` sub-frame renders of fn(ctx, fSub) over `shutter` frames.
      motionBlur(fn, samples = 3, shutter = 0.5) {
        const mx = self.mb.getContext('2d');
        for (let i = 0; i < samples; i++) {
          mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, self.W, self.H);
          mx.setTransform(ctx.getTransform());
          fn(mx, f - (i * shutter) / Math.max(1, samples - 1));
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(self.mb, 0, 0); ctx.restore();
        }
      },
    };
    return api;
  }

  storyShot(shot, ts) {
    if (ts === 1) return shot;
    this._story ??= new Map();
    let v = this._story.get(shot);
    if (!v) {
      const d = (x) => x / ts;
      v = { ...shot, start: d(shot.start), end: d(shot.end), changes: shot.changes?.map(d),
        in: shot.in ? { ...shot.in, ...(shot.in.frames != null ? { frames: d(shot.in.frames) } : {}) } : shot.in,
        performance: shot.performance?.map((p) => ({ ...p, track: p.track?.map((k) => ({ ...k, f: d(k.f) })) })),
        output: { start: shot.start, end: shot.end } };
      this._story.set(shot, v);
    }
    return v;
  }

  env() {
    return { W: this.W, H: this.H, scale: this.scale, style: this.R.style, palette: this.R.style.palette ?? {}, seed: this.R.slug, tmp: this.tmp, tmpx: this.tmp.getContext('2d') };
  }

  renderShot(shot, F, canvas) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    ctx.fillStyle = this.R.style.palette?.bg ?? '#0B0F1A';
    ctx.fillRect(0, 0, this.W, this.H);
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    const ts = this.R.tl.time_scale ?? 1, fo = F - shot.start, f = fo / ts;
    const sc = this.R.scenes[shot.id];
    if (sc && shot.camera?.motion_blur && camSpeed(shot, fo) > (shot.camera.blur_threshold ?? 22)) {
      // camera motion blur: 3 sub-frame renders averaged, only on frames where the camera moves fast
      const mx = this.mb.getContext('2d');
      for (let i = 0; i < 3; i++) {
        const fSubO = fo - i / 3, fSub = fSubO / ts;
        this._subFrame = i > 0; // log text layout once per output frame, not per blur sample
        mx.setTransform(1, 0, 0, 1, 0, 0); mx.fillStyle = this.R.style.palette?.bg ?? '#0B0F1A'; mx.fillRect(0, 0, this.W, this.H);
        mx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
        sc.mod.render(mx, fSub, this.makeApi(mx, shot, F, fSub, fSubO));
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(this.mb, 0, 0); ctx.restore();
      }
      this._subFrame = false;
    } else if (sc) sc.mod.render(ctx, f, this.makeApi(ctx, shot, F, f, fo));
    else placeholder(ctx, shot, f, this.DW, this.DH);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ld = this.R.lookdev.shots?.[shot.id];
    if (ld?.stack?.length) applyStack(ctx, F, ld.stack, { ...this.env(), key: ld.key }, this.R.custom);
  }

  // Render global frame F → this.out canvas.
  frame(F) {
    const g = rewindSource(this.R.tl, F);
    if (g != null) {
      // events placed inside the rewind window are bound to the rewind picture itself
      for (const e of this.R.tl.events) if (e.frame === F) this.hit(e.id, F);
      return this.rewindFrame(F, Math.round(g));
    }
    const R = this.R, { W, H } = this, s = this.scale;
    this.layout.begin(F);
    const res = resolveFrame(R.tl, F);
    const cx = this.comp.getContext('2d');
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    if (res.b) {
      this.renderShot(res.a, F, this.cA);
      this.renderShot(res.b, F, this.cB);
      cx.fillStyle = R.style.palette?.bg ?? '#000'; cx.fillRect(0, 0, W, H);
      const fn = transition[res.transition.type] ?? R.custom[res.transition.type]?.composeTransition;
      if (!fn) throw new Error(`unknown transition type ${res.transition.type}`);
      fn(cx, this.cA, this.cB, res.p, res.transition, { ...this.env(), N: res.w1 - res.w0, F });
    } else {
      this.renderShot(res.a, F, this.cA);
      cx.drawImage(this.cA, 0, 0);
    }
    // engine-side bindings: transition events and vacuum events
    for (const sh of R.tl.shots) if (sh.in?.event && this.evById[sh.in.event]?.frame === F) this.hit(sh.in.event, F);
    for (const e of R.tl.events) if (e.kind === 'vacuum' && e.frame === F) this.hit(e.id, F);
    // event accents: shake + flashes
    const acc = eventAccents(F, R.tl.events, R.lookdev.event_fx ?? {}, R.style.palette ?? {});
    for (const id of acc.bound) this.hit(id, F);
    const ox = this.out.getContext('2d');
    ox.setTransform(1, 0, 0, 1, 0, 0); ox.globalAlpha = 1; ox.globalCompositeOperation = 'source-over';
    const [dx, dy] = acc.shake;
    if (dx || dy) {
      const k = 1 + (2 * Math.max(Math.abs(dx), Math.abs(dy)) + 2) / this.DW;
      ox.save(); ox.translate(W / 2 + dx * s, H / 2 + dy * s); ox.scale(k, k); ox.drawImage(this.comp, -W / 2, -H / 2); ox.restore();
    } else ox.drawImage(this.comp, 0, 0);
    for (const fl of acc.flashes) { ox.save(); ox.globalCompositeOperation = 'lighter'; ox.globalAlpha = M.clamp(fl.alpha); ox.fillStyle = fl.color; ox.fillRect(0, 0, W, H); ox.restore(); }
    if (R.lookdev.global?.length) applyStack(ox, F, R.lookdev.global, this.env(), R.custom);
    // timeline.fade = {from, to, max, color, final_frames}: picture dims under the captions, then everything fades out
    const fd = R.tl.fade;
    if (fd && F >= fd.from) { ox.save(); ox.globalAlpha = M.clamp((F - fd.from) / Math.max(1, fd.to - fd.from)) * (fd.max ?? 1); ox.fillStyle = fd.color ?? '#000'; ox.fillRect(0, 0, W, H); ox.restore(); }
    ox.setTransform(s, 0, 0, s, 0, 0);
    if (R.tl.hud) drawHud(ox, F, R.tl, R.style); // pixel3d persistent header/counters
    const captionRenderer = R.assets[R.style.caption?.renderer]?.render ?? drawCaptions;
    captionRenderer(ox, F, R.tl, R.style, this.layout, s);
    if (R.tl.labels?.length) drawLabels(ox, F, R.tl, R.style, this.layout, s);   // corner reference tags (Bible refs)
    ox.setTransform(1, 0, 0, 1, 0, 0);
    if (fd?.final_frames) { const k = M.clamp((F - (R.tl.frames - fd.final_frames)) / fd.final_frames); if (k > 0) { ox.save(); ox.globalAlpha = k; ox.fillStyle = fd.color ?? '#000'; ox.fillRect(0, 0, W, H); ox.restore(); } }
    return this.out;
  }

  // Rewind ending (timeline.rewind): show source frame G, then a VHS-style rewind overlay that fades out as it lands on f0.
  rewindFrame(F, G) {
    const out = this.frame(G), ox = out.getContext('2d'), { W, H } = this, s = this.scale, rw = this.R.tl.rewind;
    const n = Math.max(2, this.R.tl.frames - rw.from), u = (F - rw.from) / (n - 1), k = Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7;
    if (k > 0.02) {
      ox.save(); ox.setTransform(1, 0, 0, 1, 0, 0);
      // tracking bands: slices shifted sideways and brightened, rolling downward
      for (let b = 0; b < 3; b++) {
        const bh = Math.round(H * (0.025 + 0.02 * M.hash('rwh', b))), by = Math.round(((F * (9 + b * 5) + M.hash('rwy', b) * H) % (H + bh)) - bh), dx = Math.round((M.hash('rwx', b, F) - 0.5) * 60 * s * k);
        this.tmp.getContext('2d').clearRect(0, 0, W, H); this.tmp.getContext('2d').drawImage(out, 0, by, W, bh, 0, 0, W, bh);
        ox.drawImage(this.tmp, 0, 0, W, bh, dx, by, W, bh);
        ox.globalAlpha = 0.18 * k; ox.fillStyle = '#FFFFFF'; ox.fillRect(0, by, W, Math.max(1, Math.round(bh * 0.15))); ox.globalAlpha = 1;
      }
      // scanlines
      ox.globalAlpha = 0.16 * k; ox.fillStyle = '#000000'; const st = Math.max(2, Math.round(4 * s)); for (let y = 0; y < H; y += st) ox.fillRect(0, y, W, Math.max(1, Math.round(st / 2))); ox.globalAlpha = 1;
      // rewind glyph (two pixel triangles) top-left, blinking
      if (Math.floor(F / 6) % 2 === 0 || u < 0.15) {
        const px = Math.round(10 * s), x0 = Math.round(90 * s), y0 = Math.round(180 * s);
        ox.globalAlpha = 0.9 * Math.min(1, k * 1.5);
        for (const [col, o] of [['#000000', px], ['#FFFFFF', 0]]) { ox.fillStyle = col; for (let t = 0; t < 2; t++) for (let r = 0; r < 7; r++) { const w = 4 - Math.abs(3 - r); ox.fillRect(x0 + o + t * 5 * px + (4 - w) * px, y0 + o + r * px, w * px, px); } }
        ox.globalAlpha = 1;
      }
      ox.restore();
    }
    return out;
  }

  rgba() { return this.out.getContext('2d').getImageData(0, 0, this.W, this.H).data; }
  hitsJSON() { return Object.fromEntries([...this.hits.entries()].map(([k, v]) => [k, v.sort((a, b) => a - b)])); }
}

// camera speed in design px/frame (zoom change counted as 1000 px per 1.0)
function camSpeed(shot, f) {
  const a = cameraAt(shot, f), b = cameraAt(shot, f - 1);
  return Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.zoom - b.zoom) * 1000 + Math.abs(a.rot - b.rot) * 20;
}

function placeholder(ctx, shot, f, DW, DH) {
  ctx.fillStyle = '#1b2233'; ctx.fillRect(0, 0, DW, DH);
  ctx.fillStyle = '#ff3b6b'; ctx.font = `700 64px "${family()}"`; ctx.textAlign = 'center';
  ctx.fillText(`MISSING SCENE ${shot.id}`, DW / 2, DH / 2 + Math.sin(f / 8) * 20);
  ctx.textAlign = 'left';
}

// Style frame: palette chips, type samples, assets, character expressions, signature motif.
export function styleFrame(R) {
  const W = 1080, H = 1920, c = createCanvas(W, H), x = c.getContext('2d');
  const st = R.style, pal = st.palette ?? {};
  x.fillStyle = pal.bg ?? '#0B0F1A'; x.fillRect(0, 0, W, H);
  const disp = family(st.type?.display?.family), body = family(st.type?.body?.family);
  x.fillStyle = pal.text ?? '#fff'; x.font = `800 56px "${disp}"`; x.fillText(`STYLE · ${R.slug}`, 60, 110);
  // palette
  const entries = Object.entries(pal);
  entries.forEach(([role, hex], i) => {
    const cx = 60 + (i % 4) * 245, cy = 160 + Math.floor(i / 4) * 190;
    x.fillStyle = hex; x.beginPath(); x.roundRect(cx, cy, 220, 120, 18); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = pal.text ?? '#fff'; x.font = `600 26px "${body}"`; x.fillText(`${role} ${hex}`, cx, cy + 156);
  });
  let y = 160 + Math.ceil(entries.length / 4) * 190 + 40;
  x.font = `800 96px "${disp}"`; x.fillStyle = pal.text ?? '#fff'; x.fillText('Display Aa 0123', 60, y + 80);
  x.font = `500 44px "${body}"`; x.fillText(`Body: ${body} — the quick brown fox`, 60, y + 150);
  y += 200;
  drawKinetic(x, 100, { text: 'Caption with KEY word', highlight: ['key'], x: 540, y: y + 60, size: st.caption?.size ?? 76, font: disp,
    color: st.caption?.color ?? pal.text, hlColor: st.caption?.highlight ?? pal.accent, plate: { color: st.caption?.plate_color ?? pal.bg ?? '#000', alpha: 0.9 }, start: 0 });
  y += 160;
  // assets grid (each asset module: export function draw(ctx, t, params); optional export const preview = {params, size})
  const cells = [];
  for (const [name, mod] of Object.entries(R.assets)) {
    if (typeof mod.draw !== 'function') continue;
    const exprs = mod.expressions ?? R.chars?.characters?.find?.((ch) => ch.asset === name)?.expressions;
    if (exprs?.length) for (const e of exprs.slice(0, 8)) cells.push({ name: `${name}:${e.name ?? e}`, mod, params: { ...(mod.preview?.params ?? {}), expression: e.name ?? e } });
    else cells.push({ name, mod, params: mod.preview?.params ?? {} });
  }
  const cw = 240, ch = 280;
  cells.slice(0, 16).forEach((cell, i) => {
    const cx = 60 + (i % 4) * 245, cy = y + Math.floor(i / 4) * (ch + 20);
    x.save(); x.fillStyle = 'rgba(255,255,255,0.04)'; x.fillRect(cx, cy, cw, ch);
    x.beginPath(); x.rect(cx, cy, cw, ch); x.clip();
    x.translate(cx + cw / 2, cy + ch / 2 - 10);
    const k = (cell.mod.preview?.size ? 200 / cell.mod.preview.size : 1);
    x.scale(k, k);
    try { cell.mod.draw(x, 0, cell.params); } catch (e) { x.fillStyle = '#f33'; x.fillText('ERR', -20, 0); }
    x.restore();
    x.fillStyle = pal.text ?? '#fff'; x.font = `500 22px "${body}"`; x.fillText(cell.name.slice(0, 22), cx + 6, cy + ch - 8);
  });
  return c;
}
