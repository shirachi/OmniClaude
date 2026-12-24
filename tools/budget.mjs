#!/usr/bin/env node
// node tools/budget.mjs <slug> <stage> <tokens> [--wall <minutes>] [--note "..."]  — adds to state.json tokens and appends a
// timestamped entry to state.log (stage wall time = gap between entries, or --wall). Exit 2 above soft cap, 3 above hard cap.
import fs from 'node:fs';
import { reelDir, readJSON, writeJSON, ROOT } from '../engine/lib/paths.mjs';

const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv.splice(i, 2)[1] : undefined; };
const wallArg = opt('--wall'), noteArg = opt('--note');
const [slug, stage, tokStr] = argv;
const tokens = Number(tokStr);
if (!slug || !stage || !Number.isFinite(tokens)) { console.error('usage: node tools/budget.mjs <slug> <stage> <tokens>'); process.exit(1); }
const dir = reelDir(slug);
if (!fs.existsSync(dir)) { console.error(`no reel folder: reels/${slug}`); process.exit(1); }
const cfg = readJSON(`${ROOT}/config/budget.json`);
const sp = `${dir}/state.json`;
const st = readJSON(sp, { slug, stage: 'S0', status: 'running', next_action: '', scores: {}, loops: {}, tokens: { total: 0 }, dirty_ranges: [], notes: [] });
st.tokens ??= { total: 0 };
st.tokens[stage] = (st.tokens[stage] ?? 0) + tokens;
st.tokens.total = Object.entries(st.tokens).filter(([k]) => k !== 'total').reduce((a, [, v]) => a + v, 0);
st.log ??= [];
const now = Date.now(), prev = st.log.length ? Date.parse(st.log[st.log.length - 1].at) : null;
st.log.push({ stage, tokens, at: new Date(now).toISOString(), wall_min: wallArg != null ? Number(wallArg) : prev ? +((now - prev) / 60000).toFixed(1) : null, ...(noteArg ? { note: noteArg } : {}) });
writeJSON(sp, st);
const total = st.tokens.total, soft = st.budget?.soft ?? cfg.reel_soft_tokens, hard = st.budget?.hard ?? cfg.reel_hard_tokens, stSoft = cfg.per_stage_soft?.[stage];
const pct = (v, c) => `${((v / c) * 100).toFixed(0)}%`;
console.log(`${slug} ${stage}: +${tokens.toLocaleString()} (stage ${st.tokens[stage].toLocaleString()}${stSoft ? ` / ${stSoft.toLocaleString()} soft = ${pct(st.tokens[stage], stSoft)}` : ''})`);
console.log(`total ${total.toLocaleString()} | soft ${soft.toLocaleString()} (${pct(total, soft)}) | hard ${hard.toLocaleString()} (${pct(total, hard)})`);
if (stSoft && st.tokens[stage] > stSoft) console.log(`NOTE stage ${stage} is over its soft budget`);
if (total > hard) { console.log('HARD CAP EXCEEDED: stop and ask the user'); process.exit(3); }
if (total > soft) { console.log('soft cap exceeded: tighten scope, avoid new loops'); process.exit(2); }
