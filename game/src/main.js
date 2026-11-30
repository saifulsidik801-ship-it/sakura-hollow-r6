import * as THREE from 'three';
import { loadTextures } from './textures.js';
import world from './worldgen.js';
import { Particles } from './particles.js';
import { createPlayer } from './player.js';
import { buildWorld } from './render.js';
import { initHUD, updatePetalCounter, updateTimer, updateGravityLabel, flashPetalCounter, setWinOverlay, setLoseOverlay, setTitleOverlay } from './hud.js';
import { stageShot } from './shots.js';
import { ISLAND } from './config.js';
import { isBreakable } from './blocks.js';

const canvas = document.getElementById('game');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);

const textures = await loadTextures();

const particles = new Particles(scene);
const player = createPlayer(scene, world, {
  onPetal: (pos) => {
    collectedCount++;
    updatePetalCounter(collectedCount);
    flashPetalCounter();
    particles.burst(pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
    render.collectPetal(pos.x, pos.y, pos.z);
    if (collectedCount >= 9) win();
  },
  onFall: (reason) => lose(reason),
  onFlip: (flipped) => updateGravityLabel(flipped),
});
const render = buildWorld(scene, textures, world);

initHUD();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = !!shotName && ['title', 'play', 'flip', 'hunt'].includes(shotName);
if (shotMode) window.__shotMode = true;

let timeLeft = 600;
let collectedCount = 0;
let gameOver = false;

function win() {
  if (gameOver) return;
  gameOver = true;
  setWinOverlay(true, timeLeft);
}

function lose(reason) {
  if (gameOver) return;
  gameOver = true;
  setLoseOverlay(true, reason);
}

function doBreak() {
  if (gameOver || shotMode) return;
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  const meshes = Object.values(render.instanced).map((h) => h.mesh);
  const hits = ray.intersectObjects(meshes, false);
  if (!hits.length) return;
  const hit = hits[0];
  let kind = null;
  for (const [k, h] of Object.entries(render.instanced)) {
    if (h.mesh === hit.object) { kind = k; break; }
  }
  if (!kind || !isBreakable(kind)) return;
  const arr = render.instanced[kind].positions;
  const pos = arr[hit.instanceId];
  if (!pos) return;
  world.setBlock(pos.x, pos.y, pos.z, null);
  render.breakBlock(kind, pos.x, pos.y, pos.z);
}

function doPlace() {
  if (gameOver || shotMode) return;
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  const meshes = Object.values(render.instanced).map((h) => h.mesh);
  const hits = ray.intersectObjects(meshes, false);
  if (!hits.length) return;
  const hit = hits[0];
  const p = hit.point.clone().add(hit.face.normal.clone().multiplyScalar(0.5));
  const bx = Math.floor(p.x);
  const by = Math.floor(p.y);
  const bz = Math.floor(p.z);
  if (world.getBlock(bx, by, bz) !== null) return;
  const kind = 'grass';
  world.setBlock(bx, by, bz, kind);
  render.placeBlock(kind, bx, by, bz);
}

canvas.addEventListener('mousedown', (e) => {
  if (shotMode) return;
  if (e.button === 0) doBreak();
  else if (e.button === 2) doPlace();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'r' && !shotMode) {
    window.location.reload();
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

if (shotMode) {
  stageShot(shotName, { scene, camera, player, render, particles, hud: {
    updatePetalCounter, updateTimer, updateGravityLabel, flashPetalCounter, setWinOverlay, setLoseOverlay, setTitleOverlay,
    updateObjective: () => {},
    updateControls: () => {},
  }, world });
}

// adapt hud module functions into object expected by shots? shots uses hud.setTitleOverlay etc. We passed an object with those. But shots calls hud.updateGravityLabel etc. Good. However shots expects hud.updatePetalCounter etc. We included? We included updatePetalCounter, updateTimer, updateGravityLabel, flash... but not as methods? We passed functions references under those keys, so hud.updatePetalCounter works. Good.

let frames = 0;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  particles.update(delta, player.flipped);

  if (!shotMode) {
    player.update(delta);
    if (!gameOver) {
      timeLeft -= delta;
      if (timeLeft <= 0) {
        timeLeft = 0;
        lose('time ran out');
      }
      updateTimer(timeLeft);
    }
    updateGravityLabel(player.flipped);

    const offsetDist = 6;
    const height = player.flipped ? -2.6 : 2.6;
    const camX = player.position.x - Math.sin(player.yaw) * offsetDist;
    const camZ = player.position.z - Math.cos(player.yaw) * offsetDist;
    const camY = player.position.y + height;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(player.position.x, player.position.y + (player.flipped ? -1.4 : 1.4), player.position.z);
  } else {
    frames++;
    if (frames >= 2) window.__shotReady = true;
  }

  renderer.render(scene, camera);
}

animate();
