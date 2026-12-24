#!/usr/bin/env node
// node tools/lock.mjs take <name> <slug>  |  node tools/lock.mjs free <name> <slug>  |  node tools/lock.mjs show
// Short lock for shared files when several reels are in production (2026-12-17). Names: registry (set-fjallbacka.js, acting.mjs), library (index.json, shared docs).
// take waits up to 9 min. A lock older than 15 min counts as abandoned and is taken over.
import fs from 'node:fs';
import { ROOT, ensureDir } from '../engine/lib/paths.mjs';

const [cmd, name, slug] = process.argv.slice(2), DIR = `${ROOT}/cache/locks`, OLD = 15 * 60e3;
ensureDir(DIR);
const read = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
if (cmd === 'show') { for (const f of fs.readdirSync(DIR)) console.log(f, JSON.stringify(read(`${DIR}/${f}`))); process.exit(0); }
if (!['take', 'free'].includes(cmd) || !/^[a-z0-9-]+$/.test(name ?? '') || !slug) { console.error('usage: node tools/lock.mjs take|free <name> <slug> | show'); process.exit(1); }
const p = `${DIR}/${name}.json`;
if (cmd === 'free') {
  const cur = read(p);
  if (cur && cur.slug !== slug) { console.error(`${name} is held by ${cur.slug}, not freed`); process.exit(1); }
  fs.rmSync(p, { force: true }); console.log(`${name} free`); process.exit(0);
}
const t0 = Date.now();
for (;;) {
  try { fs.writeFileSync(p, JSON.stringify({ slug, at: Date.now() }), { flag: 'wx' }); console.log(`${name} taken by ${slug}`); process.exit(0); } catch (e) { if (e.code !== 'EEXIST') throw e; }
  const cur = read(p);
  if (cur?.slug === slug) { console.log(`${name} already yours`); process.exit(0); }
  if (cur && Date.now() - cur.at > OLD) { fs.rmSync(p, { force: true }); continue; }
  if (Date.now() - t0 > 9 * 60e3) { console.error(`${name} still held by ${cur?.slug}`); process.exit(1); }
  await new Promise((ok) => setTimeout(ok, 1000));
}
