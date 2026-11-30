import * as THREE from 'three';
import { createRenderer, setupScene, handleResize } from './render.js';
import { loadTextures, textures } from './textures.js';
import { SEED, PLAYER, TIMER_SECONDS } from './config.js';
import { generateWorld } from './worldgen.js';
import { buildWorldMesh } from './world.js';
import { createPlayer } from './player.js';
import { createParticles } from './particles.js';
import { createHUD } from './hud.js';
import { stageShot } from './shots.js';

const url = new URL(location.href);
const shot = url.searchParams.get('shot');
const seedParam = url.searchParams.get('seed');
const seed = seedParam ? parseInt(seedParam, 10) : SEED;

let world, scene, renderer, camera, worldGroupRef, player, particles, hud;
let flipped = false;
let state = shot ? 'shot' : 'title';
let timeLeft = TIMER_SECONDS;
let petalsCollected = 0;
let petals = [];
let started = false;
let firstRendered = false;

function setFlipped(v) {
  flipped = v;
  if (worldGroupRef && worldGroupRef.group) {
    worldGroupRef.group.scale.y = v ? -1 : 1;
  }
  if (player && typeof player.setGravity === 'function') {
    player.setGravity(v ? 20 : -20);
  }
  if (particles) { /* particles update reads flipped via update arg */ }
  if (hud) hud.updateGravity(v);
}

function rebuildWorldMesh() {
  const old = worldGroupRef.group;
  const newG = buildWorldMesh(world, textures);
  scene.remove(old);
  scene.add(newG);
  worldGroupRef.group = newG;
}

function createPetalMesh(p) {
  const geo = new THREE.SphereGeometry(0.25, 12, 8);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffb7c5, emissive: 0xff8fab, emissiveIntensity: 1.2 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(p.x, p.y, p.z);
  return mesh;
}

function resetGame() {
  // regenerate world
  world = generateWorld(seed);
  // rebuild mesh
  if (worldGroupRef.group) scene.remove(worldGroupRef.group);
  const g = buildWorldMesh(world, textures);
  scene.add(g);
  worldGroupRef.group = g;
  // petals
  petals.forEach((p) => scene.remove(p.mesh));
  petals = world.petals.map((p) => ({ ...p, collected: false, mesh: createPetalMesh(p) }));
  petals.forEach((p) => scene.add(p.mesh));
  if (player) player.reset();
  flipped = false;
  setFlipped(false);
  timeLeft = TIMER_SECONDS;
  petalsCollected = 0;
  state = 'title';
  if (hud) {
    hud.updatePetals(0);
    hud.updateTimer(TIMER_SECONDS);
    hud.updateGravity(false);
    hud.showTitle();
    hud.hideWin();
    hud.hideLose();
  }
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const r = Math.floor(sec % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

async function main() {
  await loadTextures();

  world = generateWorld(seed);
  scene = new THREE.Scene();
  const lights = setupScene(scene, textures);

  renderer = createRenderer();
  const oldCanvas = document.getElementById('canvas');
  if (oldCanvas) oldCanvas.replaceWith(renderer.domElement);
  renderer.domElement.id = 'canvas';

  camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 500);

  const wg = buildWorldMesh(world, textures);
  scene.add(wg);
  worldGroupRef = { group: wg };

  hud = createHUD();
  particles = createParticles(scene);
  player = createPlayer({ scene, world, worldGroupRef, textures });

  petals = world.petals.map((p) => ({ ...p, collected: false, mesh: createPetalMesh(p) }));
  petals.forEach((p) => scene.add(p.mesh));

  // initial HUD
  hud.updatePetals(0);
  hud.updateTimer(TIMER_SECONDS);
  hud.updateGravity(false);

  if (shot) {
    if (shot === 'title') hud.showTitle();
    else { hud.hideTitle(); hud.hideWin(); hud.hideLose(); }
    if (shot === 'flip') setFlipped(true);
    stageShot(shot, { camera, player, world, worldGroup: worldGroupRef.group, particles, hud, scene, setFlipped, petals });
  } else {
    hud.showTitle();
    camera.position.set(12, 6, 18);
    camera.lookAt(0, 4, 0);
  }

  // input
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && state === 'title' && !shot) {
      state = 'playing';
      started = true;
      hud.hideTitle();
    }
    if (e.code === 'KeyR') {
      resetGame();
    }
    if (state === 'playing' || state === 'shot') {
      if (e.code === 'KeyF') setFlipped(true);
      if (e.code === 'KeyG') setFlipped(false);
    }
  });

  // click mine/place
  document.addEventListener('mousedown', (e) => {
    if (shot) return;
    if (state !== 'playing') return;
    if (!document.pointerLockElement) return;
    const origin = camera.position.clone();
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const hit = player.raycast(origin, dir, 6);
    if (!hit.hit) return;
    if (e.button === 0) {
      // break
      world.setBlock(hit.block.x, hit.block.y, hit.block.z, 0);
      rebuildWorldMesh();
    } else if (e.button === 2) {
      // place
      const { x, y, z } = hit.prev;
      // avoid placing inside player
      const pp = player.position;
      const dx = Math.abs(x + 0.5 - pp.x);
      const dy = Math.abs(y + 0.5 - (pp.y + 0.85));
      const dz = Math.abs(z + 0.5 - pp.z);
      if (dx < 0.9 && dy < 1.8 && dz < 0.9) return;
      if (world.getBlock(x, y, z) === 0) {
        world.setBlock(x, y, z, 3);
        rebuildWorldMesh();
      }
    }
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('resize', () => handleResize(camera, renderer));

  let last = performance.now();
  function loop() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (state === 'playing') {
      player.update(dt);
      if (!shot) player.updateCamera(camera);
      particles.update(dt, flipped);
      // animate petals
      petals.forEach((p) => {
        if (p.collected) return;
        p.mesh.rotation.y += dt * 1.2;
        p.mesh.position.y = p.y + Math.sin(now / 800 + p.x) * 0.15;
      });
      // collection
      petals.forEach((p) => {
        if (p.collected) return;
        if (p.mesh.position.distanceTo(player.position) < 1.6) {
          p.collected = true;
          p.mesh.visible = false;
          petalsCollected++;
          hud.updatePetals(petalsCollected);
          if (petalsCollected >= 9) {
            state = 'won';
            hud.showWin(formatTime(TIMER_SECONDS - timeLeft));
          }
        }
      });
      // timer
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        state = 'lost';
        hud.showLose();
      }
      hud.updateTimer(timeLeft);
    } else {
      particles.update(dt, flipped);
    }

    renderer.render(scene, camera);

    if (!firstRendered) {
      firstRendered = true;
      window.__shotReady = true;
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

main().catch((err) => console.error(err));
