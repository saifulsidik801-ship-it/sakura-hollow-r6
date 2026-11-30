import * as THREE from 'three';
import { BLOCK, BLOCK_FACES, BLOCK_META } from './blocks.js';

const FACE_ORDER = ['top', 'bottom', 'north', 'south', 'east', 'west'];

export function makeMaterial(type, textures) {
  const faces = BLOCK_FACES[type];
  const meta = BLOCK_META[type] || {};
  const mats = faces.map((texKey) => {
    let map = null;
    if (texKey && textures[texKey]) map = textures[texKey];
    const m = new THREE.MeshStandardMaterial({
      map,
      color: map ? 0xffffff : (meta.color !== undefined ? meta.color : 0xffffff),
      transparent: !!meta.transparent,
      opacity: meta.opacity !== undefined ? meta.opacity : 1,
      emissive: meta.emissive || 0,
      emissiveIntensity: meta.emissiveIntensity || 0,
      roughness: 0.85,
      metalness: 0.05,
    });
    if (meta.transparent) {
      m.depthWrite = false;
    }
    return m;
  });
  return mats;
}

// Build instanced meshes grouped by block type.
export function buildWorldMesh(world, textures) {
  const group = new THREE.Group();
  const byType = new Map();
  for (const [k, type] of world.blocks) {
    if (type === BLOCK.AIR) continue;
    if (!byType.has(type)) byType.set(type, []);
    byType.get(type).push(k);
  }
  const geo = new THREE.BoxGeometry(1, 1, 1);
  for (const [type, keys] of byType) {
    const mats = makeMaterial(type, textures);
    const mesh = new THREE.InstancedMesh(geo, mats, keys.length);
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    const m = new THREE.Matrix4();
    keys.forEach((k, i) => {
      const parts = k.split(',');
      const x = parseFloat(parts[0]);
      const y = parseFloat(parts[1]);
      const z = parseFloat(parts[2]);
      m.makeTranslation(x + 0.5, y + 0.5, z + 0.5);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  }
  return group;
}
