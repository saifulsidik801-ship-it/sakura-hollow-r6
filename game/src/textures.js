import * as THREE from 'three';
import { TEXTURES } from './config.js';
import { BLOCKS } from './blocks.js';

export async function loadTextures() {
  const loader = new THREE.TextureLoader();
  const base = '../assets/textures/';
  const textures = {};
  await Promise.all(TEXTURES.map((name) => new Promise((resolve, reject) => {
    loader.load(base + name, (tex) => {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      textures[name] = tex;
      resolve();
    }, undefined, reject);
  })));
  return textures;
}

export function createMaterials(textures) {
  const materials = {};
  for (const kind in BLOCKS) {
    const def = BLOCKS[kind];
    const tex = textures[def.texture];
    const mat = new THREE.MeshLambertMaterial({ map: tex });
    if (def.emissive) {
      mat.emissive = new THREE.Color(def.emissive);
      mat.emissiveIntensity = (kind === 'petal') ? 2.2 : 1.4;
    }
    if (kind === 'petal') {
      mat.transparent = true;
      mat.opacity = 0.95;
    }
    materials[kind] = mat;
  }
  return materials;
}

export function buildSky(scene, textures) {
  const geo = new THREE.SphereGeometry(220, 32, 16);
  const mat = new THREE.MeshBasicMaterial({
    map: textures['sky.png'],
    side: THREE.BackSide,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  scene.fog = new THREE.Fog(0xffb088, 50, 170);
  scene.background = new THREE.Color(0xffa37a);
  return mesh;
}
