import * as THREE from 'three';

export const textures = {}; // populated by loadTextures()

const BASE = 'assets/textures/';

function makeStoneTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(0, 0, size, size);
  // variation
  for (let i = 0; i < 4000; i++) {
    const v = 90 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    const w = 2 + Math.floor(Math.random() * 6);
    const h = 2 + Math.floor(Math.random() * 6);
    ctx.fillRect(x, y, w, h);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}

function makeFlowerTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  // grass base
  ctx.fillStyle = '#4a7c3a';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3000; i++) {
    const g = 90 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgb(60,${g},40)`;
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    ctx.fillRect(x, y, 2, 2);
  }
  // flowers
  const colors = ['#ffb7c5', '#ffffff', '#ff8fab', '#ffe0e9'];
  for (let i = 0; i < 120; i++) {
    const c = colors[Math.floor(Math.random() * colors.length)];
    ctx.fillStyle = c;
    const x = Math.floor(Math.random() * size);
    const y = Math.floor(Math.random() * size);
    ctx.beginPath();
    ctx.arc(x, y, 4 + Math.random() * 4, 0, Math.PI * 2);
    ctx.fill();
    // center
    ctx.fillStyle = '#ffdd55';
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}

export function loadTextures() {
  return new Promise((resolve) => {
    const manager = new THREE.LoadingManager(() => {
      // procedural
      textures.stone = makeStoneTexture();
      textures.flower = makeFlowerTexture();
      resolve();
    });
    const loader = new THREE.TextureLoader(manager);
    const add = (name, file) => {
      const t = loader.load(BASE + file);
      t.colorSpace = THREE.SRGBColorSpace;
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      textures[name] = t;
    };
    add('grass', 'grass.png');
    add('dirt', 'dirt.png');
    add('stone-path', 'stone-path.png');
    add('sakura-bark', 'sakura-bark.png');
    add('sakura-canopy', 'sakura-canopy.png');
    add('pagoda-wall', 'pagoda-wall.png');
    add('pagoda-roof', 'pagoda-roof.png');
    add('lantern', 'lantern.png');
    add('sky', 'sky.png');
  });
}
