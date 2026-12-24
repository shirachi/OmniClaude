#!/usr/bin/env node
// node tools/asset-provenance.mjs [--check] [dir]      — validate third-party asset records (default library/assets/third_party)
// node tools/asset-provenance.mjs --credits <slug>     — print the attribution block for a reel's sprites (final report / post copy)
// node tools/asset-provenance.mjs --new <kind>/<id>    — create an empty record folder with a SOURCE.json template
// Every third-party asset is a folder <kind>/<id>/ with SOURCE.json + original/ (files exactly as downloaded, never edited)
// and optional derived/ (our crops, recolors, sheets). Kinds: character, environment, prop, effect, animation.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { ROOT, reelDir, parseArgs } from '../engine/lib/paths.mjs';

export const KINDS = ['character', 'environment', 'prop', 'effect', 'animation'];
// Allowed for commercial video without share-alike or non-commercial terms. Everything else is refused.
export const LICENSES = {
  'CC0-1.0': { attribution: false, url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  'CC-BY-3.0': { attribution: true, url: 'https://creativecommons.org/licenses/by/3.0/' },
  'CC-BY-4.0': { attribution: true, url: 'https://creativecommons.org/licenses/by/4.0/' },
  'OGA-BY-3.0': { attribution: true, url: 'https://static.opengameart.org/OGA-BY-3.0.txt' },
};
const OK_EXT = new Set(['.png', '.gif', '.txt', '.md', '.json']); // images + license/readme text only; no code, no archives
const REQUIRED = ['id', 'title', 'kind', 'source_url', 'creator', 'license', 'license_url', 'attribution_required', 'retrieved', 'files', 'approved_by_user'];
const sha256 = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];

export function checkRecord(folder) {
  const fails = [], warns = [], rel = path.relative(ROOT, folder).replace(/\\/g, '/');
  const src = path.join(folder, 'SOURCE.json');
  if (!fs.existsSync(src)) return { fails: [`${rel}: SOURCE.json missing`], warns };
  let s; try { s = JSON.parse(fs.readFileSync(src, 'utf8')); } catch (e) { return { fails: [`${rel}: SOURCE.json invalid JSON (${e.message})`], warns }; }
  for (const k of REQUIRED) if (s[k] == null || s[k] === '') fails.push(`${rel}: SOURCE.json missing "${k}"`);
  if (s.kind && !KINDS.includes(s.kind)) fails.push(`${rel}: kind "${s.kind}" not one of ${KINDS.join(', ')}`);
  const lic = LICENSES[s.license];
  if (s.license && !lic) fails.push(`${rel}: license "${s.license}" not allowed (allowed: ${Object.keys(LICENSES).join(', ')}; share-alike, GPL, non-commercial and unknown are refused)`);
  if (lic?.attribution && !s.attribution_required) fails.push(`${rel}: ${s.license} requires attribution; set attribution_required true`);
  if (s.attribution_required && !s.attribution_text) fails.push(`${rel}: attribution_text missing`);
  if (s.source_url && !/^https:\/\//.test(s.source_url)) fails.push(`${rel}: source_url must be https`);
  if (!fs.existsSync(path.join(folder, 'original'))) fails.push(`${rel}: original/ folder missing (keep the files exactly as downloaded)`);
  for (const f of s.files ?? []) {
    const p = path.join(folder, f.path ?? '');
    if (!f.path || !fs.existsSync(p)) { fails.push(`${rel}: listed file missing: ${f.path}`); continue; }
    if (f.path.startsWith('original/') && f.sha256 && sha256(p) !== f.sha256) fails.push(`${rel}: ${f.path} changed since download (sha256 mismatch) — originals must stay untouched`);
    if (!f.sha256 && f.path.startsWith('original/')) fails.push(`${rel}: ${f.path} has no sha256`);
  }
  for (const f of walk(folder)) {
    const ext = path.extname(f).toLowerCase(), r = path.relative(folder, f).replace(/\\/g, '/');
    if (!OK_EXT.has(ext)) fails.push(`${rel}: ${r} — file type ${ext || '(none)'} not allowed (images and text only)`);
    if (r.startsWith('original/') && !(s.files ?? []).some((x) => x.path === r)) warns.push(`${rel}: ${r} not listed in SOURCE.json files`);
  }
  return { fails, warns, record: s };
}

/** Check every record folder under root (a folder is a record when it contains SOURCE.json or original/). */
export function checkTree(root) {
  const fails = [], warns = [], records = [];
  const folders = new Set(walk(root).filter((f) => path.basename(f) === 'SOURCE.json' || f.includes(`${path.sep}original${path.sep}`))
    .map((f) => path.basename(f) === 'SOURCE.json' ? path.dirname(f) : f.slice(0, f.indexOf(`${path.sep}original${path.sep}`))));
  for (const d of folders) { const r = checkRecord(d); fails.push(...r.fails); warns.push(...r.warns); if (r.record) records.push(r.record); }
  for (const f of walk(root)) if (/\.(png|gif)$/i.test(f) && ![...folders].some((d) => f.startsWith(d + path.sep))) fails.push(`${path.relative(ROOT, f).replace(/\\/g, '/')}: image with no provenance record`);
  return { fails, warns, records, count: folders.size };
}

export function credits(records) {
  const lines = records.filter((r) => r.attribution_required).map((r) => `- ${r.attribution_text}`);
  const cc0 = records.filter((r) => !r.attribution_required).map((r) => `${r.title} by ${r.creator} (CC0)`);
  return [...lines, ...(cc0.length ? [`- Also used (CC0, credit appreciated): ${cc0.join('; ')}`] : [])].join('\n');
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] ?? '').href;
if (isMain) {
  const a = parseArgs(process.argv.slice(2));
  if (a.new) {
    const [kind, id] = String(a.new).split('/');
    if (!KINDS.includes(kind) || !id) { console.error(`usage: --new <${KINDS.join('|')}>/<id>`); process.exit(1); }
    const d = `${ROOT}/library/assets/third_party/${kind}/${id}`;
    if (fs.existsSync(d)) { console.error(`exists, not overwriting: ${d}`); process.exit(1); }
    fs.mkdirSync(`${d}/original`, { recursive: true }); fs.mkdirSync(`${d}/derived`, { recursive: true });
    fs.writeFileSync(`${d}/SOURCE.json`, JSON.stringify({ id, title: '', kind, source_url: '', download_url: '', creator: '', creator_url: '', license: 'CC0-1.0', license_url: LICENSES['CC0-1.0'].url, attribution_required: false, attribution_text: '', retrieved: '', files: [], checked_by: 'Director (license read on the asset page)', approved_by_user: '', notes: '' }, null, 1));
    console.log(`created ${path.relative(ROOT, d)}/ (fill SOURCE.json, put files in original/, then run --check)`); process.exit(0);
  }
  if (a.credits) {
    const r = checkTree(`${reelDir(a.credits)}/assets/sprites`);
    console.log(r.records.length ? credits(r.records) : '(no third-party sprites in this reel)'); process.exit(0);
  }
  const root = path.resolve(a._[0] ?? `${ROOT}/library/assets/third_party`);
  const r = checkTree(root);
  r.warns.forEach((m) => console.log('WARN ' + m)); r.fails.forEach((m) => console.log('FAIL ' + m));
  console.log(`${r.fails.length ? 'FAIL' : 'PASS'} asset-provenance: ${r.count} record(s), ${r.fails.length} fail, ${r.warns.length} warn`);
  process.exit(r.fails.length ? 1 : 0);
}
