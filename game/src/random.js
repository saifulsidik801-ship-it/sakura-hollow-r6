// Deterministic seeded PRNG (mulberry32). Returns a function yielding [0,1).
// Used for all procedural generation so the world is reproducible from SEED.
export function createRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function rngPick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
