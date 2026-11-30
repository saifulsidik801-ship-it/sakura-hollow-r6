import * as THREE from 'three';
import { createMaterials, buildSky } from './textures.js';

export function buildWorld(scene, textures, world) {
  const materials = createMaterials(textures);
  buildSky(scene, textures);

  const groups = world.allBlocks();
  const geometry = new THREE.BoxGeometry(1, 1, 1);

  const instanced = {};

  function rebuildHandle(h) {
    h.mesh.count = h.positions.length;
    const m = new THREE.Matrix4();
    for (let i = 0; i < h.positions.length; i++) {
      const p = h.positions[i];
      m.makeTranslation(p.x + 0.5, p.y + 0.5, p.z + 0.5);
      h.mesh.setMatrixAt(i, m);
    }
    h.mesh.instanceMatrix.needsUpdate = true;
  }

  for (const kind in groups) {
    if (kind === 'petal') continue;
    const positions = groups[kind].map((p) => ({ x: p.x, y: p.y, z: p.z }));
    const capacity = positions.length + 512;
    const mesh = new THREE.InstancedMesh(geometry, materials[kind], Math.max(1, capacity));
    mesh.count = positions.length;
    const m = new THREE.Matrix4();
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      m.makeTranslation(p.x + 0.5, p.y + 0.5, p.z + 0.5);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);
    instanced[kind] = { mesh, positions };
  }

  // warm point lights at a handful of lantern positions
  const lanterns = groups['lantern'] || [];
  const lightCount = Math.min(8, lanterns.length);
  const step = Math.max(1, Math.floor(lanterns.length / lightCount));
  for (let i = 0; i < lanterns.length && i < lanterns.length; i += step) {
    const l = lanterns[i];
    const pl = new THREE.PointLight(0xff9944, 1.1, 16);
    pl.position.set(l.x + 0.5, l.y + 1.0, l.z + 0.5);
    scene.add(pl);
  }

  // petals as glowing pink octahedrons
  const petalMeshes = [];
  const petalGeo = new THREE.OctahedronGeometry(0.35, 0);
  const petalMat = materials['petal'];
  const petalPositions = world.petalPositions || [];
  for (const p of petalPositions) {
    const mesh = new THREE.Mesh(petalGeo, petalMat);
    mesh.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
    scene.add(mesh);
    petalMeshes.push({ mesh, pos: { x: p.x, y: p.y, z: p.z } });
  }

  // pond: flat translucent blue surface
  const pondGeo = new THREE.CircleGeometry(4.2, 32);
  const pondMat = new THREE.MeshBasicMaterial({ color: 0x4a90d9, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
  const pond = new THREE.Mesh(pondGeo, pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(12, 0.05, 6);
  scene.add(pond);

  function breakBlock(kind, x, y, z) {
    const h = instanced[kind];
    if (!h) return;
    const idx = h.positions.findIndex((p) => p.x === x && p.y === y && p.z === z);
    if (idx < 0) return;
    h.positions.splice(idx, 1);
    rebuildHandle(h);
  }

  function placeBlock(kind, x, y, z) {
    if (!instanced[kind]) {
      const mat = materials[kind];
      const mesh = new THREE.InstancedMesh(geometry, mat, 256);
      mesh.count = 0;
      scene.add(mesh);
      instanced[kind] = { mesh, positions: [] };
    }
    const h = instanced[kind];
    if (h.positions.some((p) => p.x === x && p.y === y && p.z === z)) return;
    h.positions.push({ x, y, z });
    rebuildHandle(h);
  }

  function collectPetal(x, y, z) {
    const pm = petalMeshes.find((p) => p.pos.x === x && p.pos.y === y && p.pos.z === z);
    if (pm) pm.mesh.visible = false;
  }

  return {
    scene,
    materials,
    geometry,
    instanced,
    petalMeshes,
    pond,
    lanterns,
    breakBlock,
    placeBlock,
    collectPetal,
    rebuildHandle,
  };
}
