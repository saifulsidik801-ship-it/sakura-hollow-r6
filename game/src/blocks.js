// Data-driven table of block kinds. Worldgen and rendering both read this.

export const BLOCK = {
  GRASS: 'grass',
  DIRT: 'dirt',
  STONE: 'stone',
  STONE_PATH: 'stonePath',
  SAKURA_BARK: 'sakuraBark',
  SAKURA_CANOPY: 'sakuraCanopy',
  PAGODA_ROOF: 'pagodaRoof',
  PAGODA_WALL: 'pagodaWall',
  LANTERN: 'lantern',
  FLOWER: 'flower',
  PETAL: 'petal',
};

export const BLOCKS = {
  grass: { id: 'grass', name: 'Grass', texture: 'grass.png', solid: true, breakable: true, emissive: null, collectible: false },
  dirt: { id: 'dirt', name: 'Dirt', texture: 'dirt.png', solid: true, breakable: true, emissive: null, collectible: false },
  stone: { id: 'stone', name: 'Stone', texture: 'stone-path.png', solid: true, breakable: true, emissive: null, collectible: false },
  stonePath: { id: 'stonePath', name: 'Stone Path', texture: 'stone-path.png', solid: true, breakable: true, emissive: null, collectible: false },
  sakuraBark: { id: 'sakuraBark', name: 'Sakura Bark', texture: 'sakura-bark.png', solid: true, breakable: true, emissive: null, collectible: false },
  sakuraCanopy: { id: 'sakuraCanopy', name: 'Sakura Canopy', texture: 'sakura-canopy.png', solid: true, breakable: true, emissive: null, collectible: false },
  pagodaRoof: { id: 'pagodaRoof', name: 'Pagoda Roof', texture: 'pagoda-roof.png', solid: true, breakable: false, emissive: null, collectible: false },
  pagodaWall: { id: 'pagodaWall', name: 'Pagoda Wall', texture: 'pagoda-wall.png', solid: true, breakable: false, emissive: null, collectible: false },
  lantern: { id: 'lantern', name: 'Lantern', texture: 'lantern.png', solid: true, breakable: true, emissive: 0xff8833, collectible: false },
  flower: { id: 'flower', name: 'Flower', texture: 'kimono.png', solid: false, breakable: true, emissive: null, collectible: false },
  petal: { id: 'petal', name: 'Sakura Petal', texture: 'face.png', solid: false, breakable: false, emissive: 0xff66aa, collectible: true },
};

export function getBlockDef(kind) {
  return BLOCKS[kind] || null;
}

export function isSolid(kind) {
  const d = BLOCKS[kind];
  return !!d && d.solid;
}

export function isBreakable(kind) {
  const d = BLOCKS[kind];
  return !!d && d.breakable;
}
