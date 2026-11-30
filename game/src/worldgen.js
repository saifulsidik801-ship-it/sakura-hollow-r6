import { createRandom } from './random.js';
import { SEED, ISLAND } from './config.js';
import { BLOCK } from './blocks.js';

// World stored as Map keyed by "x,y,z" -> block kind id.
const blocks = new Map();

function key(x, y, z) { return x + ',' + y + ',' + z; }

export function getBlock(x, y, z) {
  return blocks.has(key(x, y, z)) ? blocks.get(key(x, y, z)) : null;
}

export function setBlock(x, y, z, kind) {
  const k = key(x, y, z);
  if (kind === null || kind === undefined) blocks.delete(k);
  else blocks.set(k, kind);
}

export function allBlocks() {
  const groups = {};
  for (const [k, v] of blocks) {
    const parts = k.split(',');
    const entry = { x: Number(parts[0]), y: Number(parts[1]), z: Number(parts[2]) };
    if (!groups[v]) groups[v] = [];
    groups[v].push(entry);
  }
  return groups;
}

export function blockCount() { return blocks.size; }

const rng = createRandom(SEED);

function surfaceHeight(x, z) {
  const r = Math.hypot(x, z);
  if (r <= ISLAND.topRadius) return 8;
  if (r <= ISLAND.middleRadius) return 4;
  if (r <= ISLAND.meadowRadius) return 0;
  return null;
}

function bottomY(x, z) {
  const r = Math.hypot(x, z);
  const t = Math.min(1, r / ISLAND.meadowRadius);
  return Math.round(ISLAND.bottomPoint * (1 - t));
}

// Fill solid island columns.
for (let x = -ISLAND.meadowRadius; x <= ISLAND.meadowRadius; x++) {
  for (let z = -ISLAND.meadowRadius; z <= ISLAND.meadowRadius; z++) {
    const top = surfaceHeight(x, z);
    if (top === null) continue;
    const by = bottomY(x, z);
    for (let y = by; y <= top; y++) {
      let kind;
      if (y === top) kind = BLOCK.GRASS;
      else if (y >= top - 2) kind = BLOCK.DIRT;
      else kind = BLOCK.STONE;
      setBlock(x, y, z, kind);
    }
  }
}

// Pond: shallow depression in meadow.
const pondCx = 12, pondCz = 6;
for (let x = pondCx - 4; x <= pondCx + 4; x++) {
  for (let z = pondCz - 4; z <= pondCz + 4; z++) {
    if (Math.hypot(x - pondCx, z - pondCz) > 4) continue;
    // lower floor by 1
    setBlock(x, 0, z, null);
    setBlock(x, -1, z, BLOCK.DIRT);
    // stone ring at surface around
  }
}
// stone ring
for (let x = pondCx - 5; x <= pondCx + 5; x++) {
  for (let z = pondCz - 5; z <= pondCz + 5; z++) {
    if (Math.hypot(x - pondCx, z - pondCz) > 5 || Math.hypot(x - pondCx, z - pondCz) < 4.2) continue;
    setBlock(x, 0, z, BLOCK.STONE);
    setBlock(x, -1, z, BLOCK.STONE);
  }
}

// Torii gate on landing flat (south edge).
const gateX = 0, gateZ = 20;
for (let y = 1; y <= 4; y++) {
  setBlock(gateX - 1, y, gateZ, BLOCK.SAKURA_BARK);
  setBlock(gateX + 1, y, gateZ, BLOCK.SAKURA_BARK);
}
for (let x = gateX - 1; x <= gateX + 1; x++) {
  setBlock(x, 4, gateZ, BLOCK.SAKURA_BARK);
  setBlock(x, 5, gateZ, BLOCK.SAKURA_BARK);
}

// Winding stone path S-curve from torii to center/top.
const pathPoints = [];
for (let i = 0; i <= 40; i++) {
  const t = i / 40;
  const x = Math.round(6 * Math.sin(t * Math.PI));
  const z = Math.round(18 - t * 18);
  const y = Math.round(t * 8);
  pathPoints.push({ x, y, z });
}
for (const p of pathPoints) {
  for (let dx = -1; dx <= 0; dx++) {
    for (let dz = 0; dz <= 1; dz++) {
      const bx = p.x + dx, bz = p.z + dz;
      // support column
      const top = surfaceHeight(bx, bz);
      const base = (top !== null) ? bottomY(bx, bz) : p.y;
      const minY = (top !== null) ? Math.min(base, p.y) : p.y;
      for (let y = minY; y < p.y; y++) {
        if (getBlock(bx, y, bz) === null) setBlock(bx, y, bz, (y < p.y - 2) ? BLOCK.STONE : BLOCK.DIRT);
      }
      setBlock(bx, p.y, bz, BLOCK.STONE_PATH);
    }
  }
}
// lantern posts along path (every ~6th point)
for (let i = 6; i < pathPoints.length; i += 7) {
  const p = pathPoints[i];
  const lx = p.x + 2, lz = p.z;
  setBlock(lx, p.y + 1, lz, BLOCK.SAKURA_BARK);
  setBlock(lx, p.y + 2, lz, BLOCK.SAKURA_BARK);
  setBlock(lx, p.y + 3, lz, BLOCK.LANTERN);
}

// Pagoda at center on top terrace.
function pagodaTier(cx, cz, baseY, half, roofY) {
  // walls square
  for (let x = cx - half; x <= cx + half; x++) {
    for (let z = cz - half; z <= cz + half; z++) {
      const edge = (x === cx - half || x === cx + half || z === cz - half || z === cz + half);
      if (edge) {
        for (let y = baseY; y < baseY + 2; y++) setBlock(x, y, z, BLOCK.PAGODA_WALL);
      }
    }
  }
  // roof slab with overhang
  const oh = half + 1;
  for (let x = cx - oh; x <= cx + oh; x++) {
    for (let z = cz - oh; z <= cz + oh; z++) {
      setBlock(x, roofY, z, BLOCK.PAGODA_ROOF);
    }
  }
  // lifted corners
  const corners = [[-oh, -oh], [-oh, oh], [oh, -oh], [oh, oh]];
  for (const [dx, dz] of corners) {
    setBlock(cx + dx, roofY + 1, cz + dz, BLOCK.PAGODA_ROOF);
  }
}

// tier1 base at top surface y=8 -> walls y=9,10 roof y=11? Let's set baseY=9
pagodaTier(0, 0, 9, 2, 11); // 5x5 walls (half=2), roof 7x7
pagodaTier(0, 0, 12, 1, 14); // 3x3 walls, roof 5x5
pagodaTier(0, 0, 15, 0, 17); // 1x1 wall, roof 3x3
// finial
setBlock(0, 18, 0, BLOCK.LANTERN);
setBlock(0, 19, 0, BLOCK.LANTERN);

// Sakura trees scattered across terraces.
function placeTree(cx, cz, surfaceY, size) {
  const h = (size === 0) ? 3 : (size === 1) ? 4 : 6;
  for (let y = 1; y <= h; y++) setBlock(cx, surfaceY + y, cz, BLOCK.SAKURA_BARK);
  // canopy blobs
  const blobs = (size === 0) ? 2 : 3;
  for (let b = 0; b < blobs; b++) {
    const by = surfaceY + h - b;
    const offX = rng.int(-2, 2);
    const offZ = rng.int(-2, 2);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
          const x = cx + offX + dx, z = cz + offZ + dz, y = by + dy;
          if (surfaceHeight(x, z) !== null || Math.hypot(x, z) <= ISLAND.meadowRadius) {
            // allow canopy anywhere
          }
          setBlock(x, y, z, BLOCK.SAKURA_CANOPY);
        }
      }
    }
  }
}

const treeSpots = [];
// meadow
for (let i = 0; i < 8; i++) {
  const a = rng() * Math.PI * 2;
  const r = 6 + rng() * 16;
  treeSpots.push({ x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r), surf: 0, size: rng.int(0, 2) });
}
// middle
for (let i = 0; i < 4; i++) {
  const a = rng() * Math.PI * 2;
  const r = 4 + rng() * 10;
  treeSpots.push({ x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r), surf: 4, size: rng.int(0, 2) });
}
// top (few)
for (let i = 0; i < 2; i++) {
  const a = rng() * Math.PI * 2;
  const r = 2 + rng() * 6;
  treeSpots.push({ x: Math.round(Math.cos(a) * r), z: Math.round(Math.sin(a) * r), surf: 8, size: rng.int(0, 1) });
}
for (const t of treeSpots) {
  // ensure surface exists
  if (surfaceHeight(t.x, t.z) === null) continue;
  // adjust surf to actual
  t.surf = surfaceHeight(t.x, t.z);
  placeTree(t.x, t.z, t.surf, t.size);
}

// Flowers in meadow flower field (south-west patch).
const fieldCx = -10, fieldCz = -8;
for (let x = fieldCx - 6; x <= fieldCx + 6; x++) {
  for (let z = fieldCz - 6; z <= fieldCz + 6; z++) {
    if (Math.hypot(x - fieldCx, z - fieldCz) > 6) continue;
    if (surfaceHeight(x, z) !== 0) continue;
    if (rng() < 0.35) setBlock(x, 1, z, BLOCK.FLOWER);
  }
}

// Bark roots hanging under island + canopy/lanterns tucked under.
const rootSpots = 12;
for (let i = 0; i < rootSpots; i++) {
  const a = rng() * Math.PI * 2;
  const r = rng() * 20;
  const x = Math.round(Math.cos(a) * r);
  const z = Math.round(Math.sin(a) * r);
  const by = bottomY(x, z);
  const len = 2 + rng.int(0, 3);
  for (let d = 1; d <= len; d++) {
    const y = by - d;
    setBlock(x, y, z, BLOCK.SAKURA_BARK);
  }
  // canopy blob under
  const cy = by - len;
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      if (Math.abs(dx)+Math.abs(dz) <= 2) setBlock(x+dx, cy, z+dz, BLOCK.SAKURA_CANOPY);
  if (rng() < 0.5) setBlock(x, cy + 1, z, BLOCK.LANTERN);
}

// Underside inverted terrace: small platform hanging below center.
const underY = -10;
for (let x = -3; x <= 3; x++) {
  for (let z = -3; z <= 3; z++) {
    if (Math.hypot(x, z) > 3.2) continue;
    setBlock(x, underY, z, BLOCK.GRASS);
  }
}
// tiny upside-down shrine on underside terrace: one roof + walls
// walls
for (let x = -1; x <= 1; x++) {
  for (let z = -1; z <= 1; z++) {
    const edge = (x === -1 || x === 1 || z === -1 || z === 1);
    if (edge) {
      setBlock(x, underY - 1, z, BLOCK.PAGODA_WALL);
      setBlock(x, underY - 2, z, BLOCK.PAGODA_WALL);
    }
  }
}
// roof (below walls in flipped orientation -> higher y? we put roof at underY+1)
for (let x = -2; x <= 2; x++) {
  for (let z = -2; z <= 2; z++) {
    setBlock(x, underY + 1, z, BLOCK.PAGODA_ROOF);
  }
}
// hanging lanterns
setBlock(-2, underY - 3, -2, BLOCK.LANTERN);
setBlock(2, underY - 3, 2, BLOCK.LANTERN);

// Petal positions.
const petals = [];
function addPetal(x, y, z) {
  petals.push({ x, y, z });
  setBlock(x, y, z, BLOCK.PETAL);
}
// two in meadow flower field
addPetal(fieldCx - 2, 1, fieldCz + 1);
addPetal(fieldCx + 3, 1, fieldCz - 2);
// two along path
addPetal(pathPoints[12].x + 1, pathPoints[12].y + 1, pathPoints[12].z);
addPetal(pathPoints[26].x - 1, pathPoints[26].y + 1, pathPoints[26].z);
// one by pond
addPetal(pondCx, 1, pondCz + 5);
// one on pagoda steps (tier1)
addPetal(2, 9, 2);
// one at treetop: use first meadow tree
const tt = treeSpots[0];
addPetal(tt.x, tt.surf + (tt.size === 0 ? 3 : tt.size === 1 ? 4 : 6) + 2, tt.z);
// two on underside terrace
addPetal(-1, underY - 3, 0);
addPetal(1, underY - 3, 0);

export const spawn = { x: 0, y: 1, z: 18, yaw: 0 };
export const petalPositions = petals;
export default { getBlock, setBlock, allBlocks, blockCount, spawn, petalPositions };
