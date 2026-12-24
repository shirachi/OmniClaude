#!/usr/bin/env node
// node tools/set-models.mjs <profile>  — rewrites the `model:` line in .claude/agents/*.md from config/models.json.
import fs from 'node:fs';
import { ROOT, readJSON } from '../engine/lib/paths.mjs';

const profile = process.argv[2];
const cfg = readJSON(`${ROOT}/config/models.json`);
const profiles = Object.keys(cfg).filter((k) => k !== 'note');
if (!profile || !cfg[profile]) { console.error(`usage: node tools/set-models.mjs <${profiles.join('|')}>`); process.exit(1); }
const map = cfg[profile];
if (Object.values(map).some((v) => String(v).includes('FILL_ME'))) { console.error(`profile "${profile}" contains FILL_ME; edit config/models.json first`); process.exit(1); }
const dir = `${ROOT}/.claude/agents`;
const changed = [];
for (const [agent, model] of Object.entries(map)) {
  const f = `${dir}/${agent}.md`;
  if (!fs.existsSync(f)) { console.error(`missing agent file: ${f}`); process.exit(1); }
  const txt = fs.readFileSync(f, 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(txt);
  if (!m || !/^model:.*$/m.test(m[1])) { console.error(`${agent}.md has no model: line in its frontmatter`); process.exit(1); }
  const fm = m[1].replace(/^model:.*$/m, `model: ${model}`);
  const out = txt.replace(m[1], fm);
  if (out !== txt) { fs.writeFileSync(f, out); changed.push(`${agent} → ${model}`); }
}
console.log(`profile ${profile}: ${changed.length ? changed.join(', ') : 'no changes'}`);
console.log('Restart Claude Code so the agents reload.');
