// Paths, IO helpers and ffmpeg discovery. Forward slashes everywhere.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..').replace(/\\/g, '/');
export const reelDir = (slug) => `${ROOT}/reels/${slug}`;
// file-name-safe form of a slug: sub-reel "biblical-relationship/c1" → "biblical-relationship_c1"
export const safeName = (slug) => String(slug).replace(/[\/]+/g, '_');
export const fileUrl = (p) => pathToFileURL(p).href;

export function readJSON(p, fallback) {
  if (!fs.existsSync(p)) {
    if (fallback !== undefined) return fallback;
    throw new Error(`missing file: ${p}`);
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
export function writeJSON(p, obj) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 1));
}
export const ensureDir = (p) => fs.mkdirSync(p, { recursive: true });
export const sha1 = (s) => crypto.createHash('sha1').update(s).digest('hex');
export const listFiles = (dir, re = /\.mjs$/) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`) : [];

// ffmpeg / ffprobe: env FFMPEG/FFPROBE, then PATH, then winget locations (PATH may be stale after install).
const found = {};
function findTool(name) {
  if (found[name] !== undefined) return found[name];
  const env = process.env[name.toUpperCase()];
  const cands = [];
  if (env) cands.push(env);
  cands.push(name);
  const la = process.env.LOCALAPPDATA;
  if (la) {
    cands.push(`${la}/Microsoft/WinGet/Links/${name}.exe`);
    const pk = `${la}/Microsoft/WinGet/Packages`;
    if (fs.existsSync(pk)) {
      for (const d of fs.readdirSync(pk).filter((d) => /ffmpeg/i.test(d))) {
        const base = `${pk}/${d}`;
        for (const sub of fs.readdirSync(base)) cands.push(`${base}/${sub}/bin/${name}.exe`);
      }
    }
  }
  cands.push(`C:/ProgramData/chocolatey/bin/${name}.exe`, `C:/ffmpeg/bin/${name}.exe`);
  for (const c of cands) {
    if (c !== name && !fs.existsSync(c)) continue;
    const r = spawnSync(c, ['-version'], { encoding: 'utf8' });
    if (r.status === 0) return (found[name] = c);
  }
  return (found[name] = null);
}
export function ffmpegPath() {
  const p = findTool('ffmpeg');
  if (!p) throw new Error('ffmpeg not found. Install it (winget install Gyan.FFmpeg) or set FFMPEG=<path to ffmpeg.exe>.');
  return p;
}
export function ffprobePath() {
  const p = findTool('ffprobe');
  if (!p) throw new Error('ffprobe not found. Install ffmpeg (winget install Gyan.FFmpeg) or set FFPROBE=<path>.');
  return p;
}
export const hasFfmpeg = () => !!findTool('ffmpeg') && !!findTool('ffprobe');

// Run ffmpeg synchronously; returns {status, stdout, stderr}.
export function ff(args, opts = {}) {
  const r = spawnSync(ffmpegPath(), ['-hide_banner', '-y', ...args], { encoding: opts.encoding ?? 'utf8', maxBuffer: 1 << 30 });
  if (r.status !== 0 && !opts.allowFail) throw new Error(`ffmpeg failed: ${String(r.stderr).slice(-1500)}`);
  return r;
}
export function ffprobeJSON(file) {
  const r = spawnSync(ffprobePath(), ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe failed: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const nxt = argv[i + 1];
      if (nxt !== undefined && !nxt.startsWith('--')) { out[k] = nxt; i++; } else out[k] = true;
    } else out._.push(a);
  }
  return out;
}
