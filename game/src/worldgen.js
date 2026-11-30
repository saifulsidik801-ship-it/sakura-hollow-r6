import { BLOCK } from './blocks.js';
import { createRng, rngInt } from './random.js';
import { SEED, ISLAND_HALF } from './config.js';

const AIR = BLOCK.AIR;
// World is a Map from "x,y,z" -> block type.

function key(x, y, z) { return `${x},${y},${z}`; }

function topY(x, z) {
  const r = Math.hypot(x, z);
  if (r > ISLAND_HALF) return null;
  if (r <= 6) return 6;
  if (r <= 16) return 4;
  if (r <= 20) return 2;
  return 1;
}

function thickness(r) {
  return Math.max(2, Math.round(6 - r * 0.18));
}

function buildPagoda(set) {
  // tier 1
  for (let x = -3; x <= 3; x++)
    for (let z = -3; z <= 3; z++)
      for (let y = 7; y <= 9; y++) {
        const wall = (x === -3 || x === 3 || z === -3 || z === 3);
        if (wall) set(x, y, z, BLOCK.PAGODA_WALL);
      }
  for (let x = -5; x <= 5; x++)
    for (let z = -5; z <= 5; z++) set(x, 10, z, BLOCK.PAGODA_ROOF);
  // tier 2
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++)
      for (let y = 11; y <= 13; y++) {
        const wall = (x === -2 || x === 2 || z === -2 || z === 2);
        if (wall) set(x, y, z, BLOCK.PAGODA_WALL);
      }
  for (let x = -4; x <= 4; x++)
    for (let z = -4; z <= 4; z++) set(x, 14, z, BLOCK.PAGODA_ROOF);
  // tier 3
  for (let x = -1; x <= 1; x++)
    for (let z = -1; z <= 1; z++)
      for (let y = 15; y <= 16; y++) {
        const wall = (x === -1 || x === 1 || z === -1 || z === 1);
        if (wall) set(x, y, z, BLOCK.PAGODA_WALL);
      }
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++) set(x, 17, z, BLOCK.PAGODA_ROOF);
  // ornament
  set(0, 18, 0, BLOCK.LANTERN);
}

function buildTorii(set, cx, baseY, cz) {
  // pillars
  for (let y = baseY; y <= baseY + 3; y++) {
    set(cx - 2, y, cz, BLOCK.PAGODA_WALL);
    set(cx + 2, y, cz, BLOCK.PAGODA_WALL);
  }
  // crossbeams
  for (let x = cx - 2; x <= cx + 2; x++) {
    set(x, baseY + 3, cz, BLOCK.PAGODA_WALL);
    set(x, baseY + 2, cz, BLOCK.PAGODA_WALL);
  }
}

function buildPath(set, rng) {
  // winding curve from torii (0,14) to center (0,0)
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = 14 * (1 - t);
    const x = Math.round(Math.sin(t * Math.PI * 2) * 3);
    const ty = topY(x, Math.round(z));
    if (ty === null) continue;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const px = x + dx;
        const pz = Math.round(z) + dz;
        const pty = topY(px, pz);
        if (pty === null) continue;
        set(px, pty, pz, BLOCK.STONE_PATH);
      }
    }
    // flanking lanterns
    if (i % 5 === 0) {
      const ly = ty + 1;
      set(x + 2, ly, Math.round(z), BLOCK.LANTERN);
      set(x - 2, ly, Math.round(z), BLOCK.LANTERN);
    }
  }
}

function buildTrees(set, rng) {
  const spots = [];
  // candidate spots on middle/lower terraces
  for (let attempt = 0; attempt < 60 && spots.length < 7; attempt++) {
    const x = rngInt(rng, -15, 15);
    const z = rngInt(rng, -15, 15);
    const ty = topY(x, z);
    if (ty === null) continue;
    const r = Math.hypot(x, z);
    if (r < 7 || r > 19) continue;
    // avoid center path/pagoda
    if (Math.hypot(x, z) < 4) continue;
    spots.push({ x, z, ty });
  }
  // de-dupe by proximity
  const chosen = [];
  for (const s of spots) {
    if (chosen.every(c => Math.hypot(c.x - s.x, c.z - s.z) > 4)) chosen.push(s);
    if (chosen.length >= 6) break;
  }
  for (const s of chosen) {
    const height = rngInt(rng, 3, 6);
    for (let y = 1; y <= height; y++) set(s.x, s.ty + y, s.z, BLOCK.TRUNK);
    const top = s.ty + height;
    // canopy blob
    for (let dx = -2; dx <= 2; dx++)
      for (let dy = 0; dy <= 2; dy++)
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dx, dy * 1.5, dz) > 2.6) continue;
          const t = top + dy;
          set(s.x + dx, t, s.z + dz, BLOCK.LEAVES);
        }
  }
}

function buildPond(set, rng) {
  const cx = -9, cz = 8;
  for (let x = cx; x < cx + 5; x++)
    for (let z = cz; z < cz + 5; z++) {
      const ty = topY(x, z);
      if (ty === null) continue;
      // lower surface by 1 to hold water
      set(x, ty, z, BLOCK.WATER);
      // edge stone
      if (x === cx || x === cx + 4 || z === cz || z === cz + 4) {
        set(x, ty - 1, z, BLOCK.STONE);
      }
    }
  // stone rim
  for (let x = cx - 1; x <= cx + 5; x++) {
    for (let z = cz - 1; z <= cz + 5; z++) {
      if (x >= cx && x < cx + 5 && z >= cz && z < cz + 5) continue;
      const ty = topY(x, z);
      if (ty === null) continue;
      if (Math.abs(x - (cx - 0.5)) <= 5.5) set(x, ty, z, BLOCK.STONE);
    }
  }
}

function buildMeadow(set) {
  for (let x = -ISLAND_HALF; x <= ISLAND_HALF; x++) {
    for (let z = -ISLAND_HALF; z <= ISLAND_HALF; z++) {
      const ty = topY(x, z);
      if (ty === null) continue;
      const r = Math.hypot(x, z);
      if (r <= 20) continue; // only outer lower terrace
      // surface becomes flower
      set(x, ty, z, BLOCK.FLOWER);
    }
  }
}

function buildHangingGarden(set, rng) {
  // underside points: hanging trees/vines below center
  for (let i = 0; i < 8; i++) {
    const x = rngInt(rng, -6, 6);
    const z = rngInt(rng, -6, 6);
    const ty = topY(x, z);
    if (ty === null) continue;
    const r = Math.hypot(x, z);
    const bot = ty - thickness(r);
    const hangLen = rngInt(rng, 2, 4);
    for (let j = 1; j <= hangLen; j++) {
      set(x, bot - j, z, j === hangLen ? BLOCK.LEAVES : BLOCK.TRUNK);
    }
    // small canopy hanging
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        set(x + dx, bot - hangLen - 1, z + dz, BLOCK.LEAVES);
      }
  }
  // vines
  for (let i = 0; i < 30; i++) {
    const x = rngInt(rng, -12, 12);
    const z = rngInt(rng, -12, 12);
    const ty = topY(x, z);
    if (ty === null) continue;
    const r = Math.hypot(x, z);
    const bot = ty - thickness(r);
    const len = rngInt(rng, 2, 5);
    for (let j = 1; j <= len; j++) {
      set(x, bot - j, z, (j === len) ? BLOCK.LEAVES : BLOCK.TRUNK);
    }
  }
  // hanging roots (dirt/stone spikes)
  for (let x = -ISLAND_HALF; x <= ISLAND_HALF; x++) {
    for (let z = -ISLAND_HALF; z <= ISLAND_HALF; z++) {
      const ty = topY(x, z);
      if (ty === null) continue;
      const r = Math.hypot(x, z);
      const bot = ty - thickness(r);
      if (rng() < 0.15) {
        const len = rngInt(rng, 1, 3);
        for (let j = 1; j <= len; j++) {
          const y = bot - j;
          if (y < -14) break;
          set(x, y, z, BLOCK.DIRT);
        }
      }
    }
  }
}

export function generateWorld(seed = SEED) {
  const rng = createRng(seed);
  const blocks = new Map();
  const set = (x, y, z, type) => {
    if (type === AIR) blocks.delete(key(x, y, z));
    else blocks.set(key(x, y, z), type);
  };
  const get = (x, y, z) => blocks.get(key(x, y, z)) || AIR;

  // base terrain
  for (let x = -ISLAND_HALF; x <= ISLAND_HALF; x++) {
    for (let z = -ISLAND_HALF; z <= ISLAND_HALF; z++) {
      const ty = topY(x, z);
      if (ty === null) continue;
      const r = Math.hypot(x, z);
      const bot = ty - thickness(r);
      for (let y = bot; y <= ty; y++) {
        let type;
        if (y === ty) {
          if (r <= 6) type = BLOCK.STONE;       // peak platform
          else if (r <= 20) type = BLOCK.GRASS;   // middle
          else type = BLOCK.GRASS;                // lower
        } else if (y >= ty - 1) {
          type = BLOCK.DIRT;
        } else {
          type = BLOCK.STONE;
        }
        set(x, y, z, type);
      }
    }
  }

  // hanging roots from base generation (deterministic extra)
  // (handled in hanging garden)

  buildPagoda(set);
  buildTorii(set, 0, 5, 14);
  buildPath(set, rng);
  buildTrees(set, rng);
  buildPond(set, rng);
  buildMeadow(set);
  buildHangingGarden(set, rng);

  const petals = [];
  let pid = 0;
  const addPetal = (x, y, z, flipped = false) => petals.push({ id: pid++, x, y, z, flipped });

  // upper world
  addPetal(0, 8, 0);
  addPetal(2, 8, 2);
  addPetal(0, 6, 14);
  addPetal(6, 6, 8);
  addPetal(-8, 6, -4);
  addPetal(10, 4, -6);
  addPetal(-5, 6, 6);
  // flipped underside
  addPetal(0, -8, 0, true);
  addPetal(4, -6, -4, true);

  return {
    seed,
    size: { x: ISLAND_HALF * 2 + 1, y: 24, z: ISLAND_HALF * 2 + 1 },
    blocks,
    getBlock(x, y, z) { return blocks.get(key(x, y, z)) || AIR; },
    setBlock(x, y, z, type) { set(x, y, z, type); },
    petals,
    spawn: { x: 0, y: 5, z: 14 },
    bounds: { min: { x: -ISLAND_HALF, y: -14, z: -ISLAND_HALF }, max: { x: ISLAND_HALF, y: 8, z: ISLAND_HALF } },
  };
}
