// Machine-wide queue for 3D renders, so several reels can be made at once (2026-12-17).
// Two full renders side by side ended in CONTEXT_LOST_WEBGL (library/lessons/voxel-chibi-batch-2026-12-15.md).
// Two lanes, first come first served: 'full' (whole shots) runs 1 at a time, 'still' (--still/--frames/--keyframes) 2 at a time.
// A ticket is a file in cache/gpu-queue/; tickets of processes that no longer exist are removed by whoever looks next.
import fs from 'node:fs';
import { ROOT, ensureDir } from './paths.mjs';

const DIR = `${ROOT}/cache/gpu-queue`, CAP = { full: 1, still: 2 };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

export async function gpuTicket(lane, label, log = console.log) {
  ensureDir(DIR);
  const name = `${lane}-${String(Date.now()).padStart(15, '0')}-${process.pid}.json`, file = `${DIR}/${name}`;
  fs.writeFileSync(file, JSON.stringify({ pid: process.pid, label, at: new Date().toISOString() }));
  const release = () => { try { fs.unlinkSync(file); } catch { /* already gone */ } };
  process.on('exit', release);
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { release(); process.exit(1); });
  let said = 0;
  for (;;) {
    const line = fs.readdirSync(DIR).filter((f) => f.startsWith(`${lane}-`) && f.endsWith('.json')).sort().filter((f) => {
      if (f === name) return true;
      const pid = +f.slice(0, -5).split('-').pop();
      if (alive(pid)) return true;
      try { fs.unlinkSync(`${DIR}/${f}`); } catch { /* another process removed it */ }
      return false;
    });
    const ahead = line.indexOf(name);
    if (ahead < CAP[lane]) return release;
    if (Date.now() - said > 60000) { let who = ''; try { const h = JSON.parse(fs.readFileSync(`${DIR}/${line[0]}`, 'utf8')); who = `${h.label} pid ${h.pid}, ${Math.round((Date.now() - Date.parse(h.at)) / 60000)} min`; } catch { /* just finished */ }
      log(`[gpu queue] ${label}: ${ahead - CAP[lane] + 1} in front (${lane} lane, first: ${who}), waiting…`); said = Date.now(); }
    await wait(1500);
  }
}
