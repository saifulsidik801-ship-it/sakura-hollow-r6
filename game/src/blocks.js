// Block type ids. 0 = air.
export const BLOCK = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  STONE_PATH: 4,
  TRUNK: 5,
  LEAVES: 6,
  PAGODA_WALL: 7,
  PAGODA_ROOF: 8,
  LANTERN: 9,
  FLOWER: 10,
  WATER: 11,
};

export const BLOCK_NAMES = {
  [BLOCK.AIR]: 'air',
  [BLOCK.GRASS]: 'grass',
  [BLOCK.DIRT]: 'dirt',
  [BLOCK.STONE]: 'stone',
  [BLOCK.STONE_PATH]: 'stone-path',
  [BLOCK.TRUNK]: 'trunk',
  [BLOCK.LEAVES]: 'leaves',
  [BLOCK.PAGODA_WALL]: 'pagoda-wall',
  [BLOCK.PAGODA_ROOF]: 'pagoda-roof',
  [BLOCK.LANTERN]: 'lantern',
  [BLOCK.FLOWER]: 'flower',
  [BLOCK.WATER]: 'water',
};

// Per-face texture keys in BoxGeometry material order: +x,-x,+y(top),-y(bottom),+z,-z. null => use color.
export const BLOCK_FACES = {
  [BLOCK.GRASS]: ['dirt','dirt','grass','dirt','dirt','dirt'],
  [BLOCK.DIRT]: ['dirt','dirt','dirt','dirt','dirt','dirt'],
  [BLOCK.STONE]: [null,null,null,null,null,null],
  [BLOCK.STONE_PATH]: ['stone-path','stone-path','stone-path','stone-path','stone-path','stone-path'],
  [BLOCK.TRUNK]: ['sakura-bark','sakura-bark','sakura-bark','sakura-bark','sakura-bark','sakura-bark'],
  [BLOCK.LEAVES]: ['sakura-canopy','sakura-canopy','sakura-canopy','sakura-canopy','sakura-canopy','sakura-canopy'],
  [BLOCK.PAGODA_WALL]: ['pagoda-wall','pagoda-wall','pagoda-wall','pagoda-wall','pagoda-wall','pagoda-wall'],
  [BLOCK.PAGODA_ROOF]: ['pagoda-roof','pagoda-roof','pagoda-roof','pagoda-roof','pagoda-roof','pagoda-roof'],
  [BLOCK.LANTERN]: ['lantern','lantern','lantern','lantern','lantern','lantern'],
  [BLOCK.FLOWER]: ['grass','grass','flower','grass','grass','grass'],
  [BLOCK.WATER]: [null,null,null,null,null,null],
};

// Per-block material flags.
export const BLOCK_META = {
  [BLOCK.STONE]: { color: 0x8a8a8a, transparent: false, emissive: 0 },
  [BLOCK.WATER]: { color: 0x3a7bd5, transparent: true, opacity: 0.55, emissive: 0 },
  [BLOCK.LANTERN]: { color: 0xffd27f, transparent: false, emissive: 0xffaa33, emissiveIntensity: 0.7 },
  [BLOCK.LEAVES]: { color: 0xffffff, transparent: false, emissive: 0 },
  [BLOCK.FLOWER]: { color: 0xffffff, transparent: false, emissive: 0 },
};

export function isSolid(type) {
  return type !== BLOCK.AIR && type !== BLOCK.WATER;
}

// Whether a block type lets light through.
export function isTransparent(type) {
  return type === BLOCK.WATER || type === BLOCK.LEAVES;
}
