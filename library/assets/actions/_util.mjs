// Shared math for stage actions. An action is a pure function (t, p, env) -> pose patch.
//   t = frames since the action's start (keeps running after p.dur, so the end state holds), p = the track entry,
//   env = { pose (resolved so far), start (pose before this action), mark(name) -> {x,y,s}, target(nameOrXY) -> [x,y], H (figure px height), seed }.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const outBack = (k, s = 1.4) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export const prog = (t, dur) => clamp(t / Math.max(1, dur));
export function hash(s, i = 0) { let h = 2166136261 ^ i; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; }
