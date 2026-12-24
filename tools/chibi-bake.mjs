#!/usr/bin/env node
// node tools/chibi-bake.mjs <slug> [--shots s1,s2] [--keyframes] [--hi] [--sheet] [--force]
// Voxel-chibi 2D style (skill style-voxel-chibi). For every timeline shot that has reels/<slug>/perf/<shot>.mjs:
//   1. bakes every actor of the shot into transparent frames  reels/<slug>/renders/sprites/<shot>/<actor>[_hi]/NNNNN.png (+ manifest)
//        one actor:  perf exports CHAR (name it: the old default, the Scholar, is retired) + pose(f)                       actor folder = the cast name
//        several:    perf exports ACTORS = { id: 'castName' } + poses(f) -> { id: pose }   actor folder = the id
//                    castName may be 'name:variant' (colour variant, cast-layered/<name>/v3/variants.json)
//      Scholar = rig3, every other cast member = rig4 (library/assets/cast-layered/<name>/v3/cast.json), one unit scale (equal face sizes).
//   2. writes reels/<slug>/scenes3d/<shot>.js (voxel town + the cards), unless that file was taken over by hand
// Unchanged shots are skipped. The bake hash sits in the scene file, so engine3d/render3d.mjs re-renders a shot's plates exactly when its bake changed.
//   --keyframes  bake only the key frames (timeline.keyframes inside the shot + shot.keyframes3d, else the middle frame) at 1.5x for the keyframe proof
//   --hi         full bake at 1.5x for the 1080x1920 final (tools/finish.mjs --final does this)
//   --sheet      no bake: one pose sheet per shot (10 frames, all actors) at renders/sprites/_sheet_<shot>.png, the cheapest look at the acting
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { HEIGHT } from '../library/assets/cast-layered/rig3.mjs';
import { drawActor as drawActor4 } from '../library/assets/cast-layered/rig4.mjs';
import { ROOT, reelDir, readJSON, writeJSON, ensureDir, sha1, parseArgs } from '../engine/lib/paths.mjs';
import { materialize, castBase } from '../library/assets/cast-layered/variants.mjs';

const a = parseArgs(process.argv.slice(2)), slug = a._[0];
if (!slug) { console.error('usage: node tools/chibi-bake.mjs <slug> [--shots s1,s2] [--keyframes] [--hi] [--sheet] [--force]'); process.exit(1); }
const dir = reelDir(slug), tl = readJSON(`${dir}/timeline.json`), PAD = 15, D2R = Math.PI / 180, PATIO = [23.0, -0.8, -5.9], KEY = !!a.keyframes, HI = !!a.hi || KEY, K = HI ? 1.5 : 1;
const CW = 800, CH = 980, FX = 400, FY = 930, PXH = 640, HEIGHT_M = 1.45, read = (p) => fs.readFileSync(p, 'utf8');
const VC = `${ROOT}/library/assets/voxel-chibi`, CL = `${ROOT}/library/assets/cast-layered`;
// several reels in production (2026-12-17): a registry line ending in `// @reel <slug>` and a set-*.js whose first line carries `@reel <slug>` count only
// for that reel's bake hash, so one reel's new set doesn't re-bake and re-render all the others. Untagged text always counts (old hashes unchanged).
// A reel that borrows another reel's tagged set must remove the tag, or edits to that set won't re-bake it.
const ownerOf = (line) => /@reel ([a-z0-9-]+)/.exec(line)?.[1], mine = (txt) => txt.split('\n').filter((l) => [undefined, slug].includes(ownerOf(l))).join('\n');
const OWNED = { 'set-tyre.js': 'crumbs-under-the-table' }, ownSet = (f) => [undefined, slug].includes(OWNED[f] ?? ownerOf(read(`${VC}/${f}`).split('\n', 1)[0]));
const dep = [`${VC}/acting.mjs`, `${VC}/shot2d.js`, `${VC}/chibi3d.js`, `${VC}/set.js`, `${VC}/props.js`, `${CL}/rig3.mjs`, `${CL}/rig4.mjs`, `${CL}/extras2d.mjs`, `${CL}/scholar/v3/v3.json`].map(read).map(mine).join('|');
const shared = fs.existsSync(`${dir}/perf`) ? fs.readdirSync(`${dir}/perf`).filter((f) => f.startsWith('_') && f.endsWith('.mjs')).sort().map((f) => read(`${dir}/perf/${f}`)).join('|') : '';
// cast style, opt-in per reel: bible/style3d.json "castStyle": "lineup" draws the cast with rig_lineup.mjs (lineup proportions and faces).
// Without the key nothing changes: same rig, same bake hash.
const LINEUP = readJSON(`${dir}/bible/style3d.json`, {})?.castStyle === 'lineup', drawActor = LINEUP ? (await import('../library/assets/cast-layered/rig_lineup.mjs')).drawActor : drawActor4;
// life layer (library/assets/voxel-chibi/life.mjs, 2026-12-06): idle life on every actor + a slow move on every camera setup.
// On by default; bible/style3d.json "life": false opts a reel out (reels shipped before the rule carry it, so their bakes are unchanged).
const LIFE_ON = readJSON(`${dir}/bible/style3d.json`, {})?.life !== false, { withLife } = await import('../library/assets/voxel-chibi/life.mjs');
const lifeDep = LIFE_ON ? ['life', read(`${VC}/life.mjs`)].join('|') : '';
const lineupDep = LINEUP ? ['lineup', read(`${CL}/rig_lineup.mjs`), ...fs.readdirSync(`${CL}/lineup-face`).filter((f) => !f.startsWith('_')).sort().map((f) => sha1(fs.readFileSync(`${CL}/lineup-face/${f}`)))].join('|') : '';
let shots = tl.shots.filter((s) => fs.existsSync(`${dir}/perf/${s.id}.mjs`));
if (a.shots) { const want = String(a.shots).split(','); shots = shots.filter((s) => want.includes(s.id)); }
if (!shots.length) { console.log(`chibi-bake: no perf modules match a timeline shot (reels/${slug}/perf/<shot>.mjs); nothing to do`); process.exit(0); }

const worldSrc = () => { const out = [], walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const q = `${d}/${e.name}`; if (e.isDirectory()) walk(q); else if (e.name.endsWith('.js')) out.push(read(q)); } }; walk(`${ROOT}/library/worlds/fjallbacka/src`); return out; };
const EMOTE = new Set(['anger', 'shock', 'exclaim', 'question', 'sparkle', 'speed', 'idea', 'drop']);   // code-drawn marks (extras2d.mjs); other fx names are the Scholar sheet's sprites
// rig pose for one actor on one frame: camera-relative yaw from the world heading, leg steps projected by that yaw
function rigPose(p, c, home = PATIO) {
  const pos = p.pos ?? home, bearing = Math.atan2(c.pos[0] - pos[0], c.pos[2] - pos[2]) / D2R, yaw = p.yaw ?? (p.heading ?? bearing) - bearing, sy = Math.sin(yaw * D2R), legs = {};
  for (const k of ['L', 'R']) { const q = p.legs?.[k] ?? {}; legs[k] = { lift: q.lift ?? 0, out: (q.out ?? 0) + (q.step ?? 0) * sy }; }
  return { ...p, yaw, legs, emotes: [...(p.emotes ?? []), ...(p.fx ?? []).filter((e) => EMOTE.has(e.name))], fx: (p.fx ?? []).filter((e) => !EMOTE.has(e.name)) };
}
const marker = '// AUTO-GENERATED by tools/chibi-bake.mjs';
// retired characters (config/retired_cast.json, user rule 2026-12-17): only reels made before the date may still bake them
const RETIRED = readJSON(`${ROOT}/config/retired_cast.json`, {});
let baked = 0, skipped = 0;
// retime layer (2026-12-13): perf/_retime.json (tools/perf-retime.mjs) warps each shot's frames onto a re-recorded VO take
const RETIME = fs.existsSync(`${dir}/perf/_retime.json`) ? JSON.parse(fs.readFileSync(`${dir}/perf/_retime.json`, 'utf8')) : {};
const { withRetime } = await import(pathToFileURL(`${VC}/retime.mjs`).href);
for (const s of shots) {
  const id = s.id, len = s.end - s.start, N = len + PAD, file = `${dir}/perf/${id}.mjs`, P00 = await import(`${pathToFileURL(file).href}?v=${Date.now()}`), RT = RETIME[id] ?? null, P0 = withRetime(P00, RT), P = LIFE_ON ? withLife(P0, { id, len: N }) : P0;
  const multi = !!(P.ACTORS && typeof P.poses === 'function'), home = P.SET === 'fjallbacka' ? [0, -0.8, 0] : PATIO;   // per-set default ground point (shot2d HOME)
  const setDep = P.SET === 'fjallbacka' ? [mine(read(`${VC}/set-fjallbacka.js`)), ...fs.readdirSync(VC).filter((f) => /^set-.*\.js$/.test(f) && ownSet(f)).sort().map((f) => read(`${VC}/${f}`)), ...worldSrc()].join('|') : '';   // set adapter + world sources: a change re-bakes and so re-renders
  if (typeof P.cam !== 'function' || (!multi && typeof P.pose !== 'function')) { console.error(`${id}: perf must export cam(f) and either pose(f) or ACTORS + poses(f)`); process.exit(1); }
  const actors = multi ? Object.entries(P.ACTORS).map(([aid, char]) => ({ aid, char })) : [{ aid: (P.CHAR ?? 'scholar').replace(':', '_'), char: P.CHAR ?? 'scholar' }];
  // colour variants: ACTORS value 'name:variant' (library/assets/cast-layered/<name>/v3/variants.json, variants.mjs). The rig draws the recoloured copy
  // (rig name A.rig) at the variant's default size (A.vsize, on top of pose size). Plain names: rig = char, nothing added to the hash.
  for (const A of actors) { const R = RETIRED[castBase(A.char)]; if (R?.since && !R.allow?.includes(slug)) { console.error(`${id}: character '${A.char}' was retired by the user on ${R.since}${!multi && !P.CHAR ? ' (perf exports no CHAR, so it fell back to him)' : ''}. Pick another cast member.`); process.exit(1); } }
  const actorsKey = JSON.stringify(actors);   // before the variant fields are added: plain-name hashes stay as they were
  for (const A of actors) { const v = materialize(A.char); A.rig = v.name; A.vsize = v.spec?.size ?? 1; A.vdep = v.dep; }
  const varDep = actors.map((A) => A.vdep).filter(Boolean).join('|');
  const poseOf = (A, f) => (multi ? P.poses(f)[A.aid] : P.pose(f)) ?? { hidden: true };
  const castDep = actors.map((A) => (A.char === 'scholar' ? '' : ['cast.json', 'overrides.json'].map((f) => `${CL}/${castBase(A.char)}/v3/${f}`).filter((f) => fs.existsSync(f)).map(read).join('|'))).join('|');
  const lineupCast = LINEUP ? actors.map((A) => `${CL}/${castBase(A.char)}/v3/lineup.json`).filter((f) => fs.existsSync(f)).map(read).join('|') : '';
  const src = sha1([dep, castDep, actorsKey, shared, read(file), s.start, s.end, PAD, ...(setDep ? [setDep] : []), ...(LINEUP ? [lineupDep, lineupCast] : []), ...(varDep ? [varDep] : []), ...(lifeDep ? [lifeDep] : []), ...(RT ? [JSON.stringify(RT)] : [])].join('|')).slice(0, 12), sdir = `${dir}/renders/sprites/${id}`;
  if (a.sheet) {
    const fr = Array.from({ length: 10 }, (_, i) => Math.round((i * (len - 1)) / 9)), k = 0.3, S = createCanvas(5 * CW * k, 2 * CH * k), c = S.getContext('2d'), cv = createCanvas(CW, CH), ctx = cv.getContext('2d'), n = actors.length, sc = (PXH / HEIGHT) * (n > 2 ? 0.7 : n > 1 ? 0.85 : 1);
    c.fillStyle = '#9aa7b8'; c.fillRect(0, 0, S.width, S.height); c.font = 'bold 20px Arial';
    fr.forEach((f, i) => {
      ctx.clearRect(0, 0, CW, CH); const cam = P.cam(f), ang = Math.atan2(cam.pos[0] - cam.look[0], cam.pos[2] - cam.look[2]), r = [Math.cos(ang), -Math.sin(ang)];
      const ps = actors.map((A) => ({ A, p: poseOf(A, f) })).filter((q) => !q.p.hidden), cx = ps.reduce((t, q) => t + (q.p.pos ?? home)[0], 0) / (ps.length || 1), cz = ps.reduce((t, q) => t + (q.p.pos ?? home)[2], 0) / (ps.length || 1);
      // lay the actors out by their sideways offset as the camera sees it (far ones first)
      ps.map((q) => { const pos = q.p.pos ?? home; return { ...q, lat: (pos[0] - cx) * r[0] + (pos[2] - cz) * r[1], depth: Math.hypot(cam.pos[0] - pos[0], cam.pos[2] - pos[2]) }; }).sort((x, y) => y.depth - x.depth)
        .forEach((q) => drawActor(ctx, { ...rigPose(q.p, cam, home), x: FX + Math.max(-300, Math.min(300, q.lat * 330)), y: FY - (q.p.y ?? 0) * (PXH / HEIGHT_M) * 0.6, scale: sc * (q.p.size ?? 1) * q.A.vsize }, q.A.rig));
      const x = (i % 5) * CW * k, y = Math.floor(i / 5) * CH * k; c.drawImage(cv, x, y, CW * k, CH * k); c.fillStyle = '#123'; c.fillText(`${id} f${f}`, x + 8, y + 22);
    });
    ensureDir(`${dir}/renders/sprites`); fs.writeFileSync(`${dir}/renders/sprites/_sheet_${id}.png`, await S.encode('png')); console.log(`${id}: sheet -> reels/${slug}/renders/sprites/_sheet_${id}.png`); continue;
  }
  let frames = Array.from({ length: N }, (_, i) => i);
  if (KEY) { frames = [...new Set([...(tl.keyframes ?? []).filter((k) => k.f >= s.start && k.f < s.end).map((k) => k.f - s.start), ...(s.keyframes3d ?? [])])].sort((x, y) => x - y); if (!frames.length) frames = [Math.floor(len / 2)]; }
  let hiAll = 1;
  for (const A of actors) {
    const base = `${sdir}/${A.aid}`, out = HI ? `${base}_hi` : base, man = readJSON(`${out}/manifest.json`, null), have = man && man.src === src && frames.every((f) => man.frames[f]) && (KEY || !man.partial);
    if (have && !a.force) { skipped++; console.log(`${id}/${A.aid}: bake cached (${src})`); }
    else {
      if (man && (man.src !== src || !KEY)) for (const f of fs.readdirSync(out)) if (/^\d+\.png$/.test(f)) fs.unlinkSync(`${out}/${f}`);
      ensureDir(out); const cv = createCanvas(CW * K, CH * K), ctx = cv.getContext('2d'), fm = man && man.src === src && KEY ? man.frames : {};
      for (const f of frames) {
        ctx.clearRect(0, 0, cv.width, cv.height); const p = poseOf(A, f);
        if (!p.hidden) drawActor(ctx, { ...rigPose(p, P.cam(f), home), x: FX * K, y: FY * K, scale: ((PXH * K) / HEIGHT) * A.vsize }, A.rig);
        fs.writeFileSync(`${out}/${String(f).padStart(5, '0')}.png`, await cv.encode('png')); fm[f] = { lamp: [FX * K, FY * K] };
      }
      const partial = Object.keys(fm).length < N;
      writeJSON(`${out}/manifest.json`, { char: A.char, actor: A.aid, src, at: Date.now(), w: CW * K, h: CH * K, feet: [FX * K, FY * K], ppm: (PXH * K) / HEIGHT_M, height_m: HEIGHT_M, ...(partial ? { partial: true } : {}), frames: fm });
      baked += frames.length; console.log(`${id}/${A.aid} (${A.char}): baked ${frames.length} frame(s)${HI ? ' at 1.5x' : ''} (${src})`);
    }
    const hiMan = readJSON(`${base}_hi/manifest.json`, null); if (!(hiMan && hiMan.src === src && !hiMan.partial)) hiAll = 0;
  }
  // scene file: carries the bake hash so the plate cache follows the bake
  const sc = `${dir}/scenes3d/${id}.js`, cur = fs.existsSync(sc) ? read(sc) : null;
  const text = `${marker} (bake ${src} hi:${hiAll}). Edit reels/${slug}/perf/${id}.mjs instead.\n// Delete this marker line to take ownership; it will then never be overwritten.\n` +
    (RT ? `import * as P00 from '../perf/${id}.mjs';\nimport { withRetime } from '/library/assets/voxel-chibi/retime.mjs';\nconst P0 = withRetime(P00, ${JSON.stringify(RT)});\n` : `import * as ${LIFE_ON ? 'P0' : 'P'} from '../perf/${id}.mjs';\n`) +
    (LIFE_ON ? `import { withLife } from '/library/assets/voxel-chibi/life.mjs';\nconst P = withLife(P0, { id: '${id}', len: ${N} });\n` : RT ? `const P = P0;\n` : '') +
    `import { shot2d } from '/library/assets/voxel-chibi/shot2d.js';\nexport const { setup, update } = shot2d(P, '/reels/${slug}/renders/sprites/${id}', ${JSON.stringify(actors.map((A) => A.aid))});\n`;
  if (cur == null || cur.startsWith(marker)) { if (cur !== text) { ensureDir(`${dir}/scenes3d`); fs.writeFileSync(sc, text); } }
  else console.log(`${id}: scenes3d/${id}.js is hand-owned (no marker); render it with --force after a re-bake`);
}
if (!a.sheet) console.log(`done: ${baked} frames baked, ${skipped} actor bake(s) cached`);
