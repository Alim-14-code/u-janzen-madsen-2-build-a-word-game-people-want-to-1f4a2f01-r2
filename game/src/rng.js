// rng.js — a small seeded random generator for WORDSPIRE, so the
// ?shot= screenshot states are reproducible and the tower's rows are
// fair. Mulberry32: fast, deterministic, good enough for letter draws.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one element of an array with the seeded RNG.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
