import * as THREE from 'three';
import { PLAYER, ISLAND, GRAVITY_KEYS } from './config.js';
import { isSolid } from './blocks.js';

export function createPlayer(scene, world, callbacks) {
  const group = new THREE.Group();
  scene.add(group);

  const loader = new THREE.TextureLoader();
  const faceTex = loader.load('../assets/textures/face.png');
  const kimonoTex = loader.load('../assets/textures/kimono.png');
  faceTex.magFilter = THREE.NearestFilter; faceTex.minFilter = THREE.NearestFilter;
  kimonoTex.magFilter = THREE.NearestFilter; kimonoTex.minFilter = THREE.NearestFilter;

  const skinMat = new THREE.MeshLambertMaterial({ color: 0xf2c9a0 });
  const hairMat = new THREE.MeshLambertMaterial({ color: 0x1a1018 });
  const kimonoMat = new THREE.MeshLambertMaterial({ map: kimonoTex });
  const faceMat = new THREE.MeshLambertMaterial({ map: faceTex });
  const limbMat = new THREE.MeshLambertMaterial({ color: 0x2a1a2a });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.3), kimonoMat);
  torso.position.set(0, 0.9, 0);
  group.add(torso);

  const headMats = [skinMat, skinMat, hairMat, skinMat, faceMat, skinMat];
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), headMats);
  head.position.set(0, 1.65, 0);
  group.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), hairMat);
  hair.position.set(0, 1.93, 0);
  group.add(hair);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.6, 0.15), limbMat);
  armL.position.set(-0.35, 1.0, 0);
  group.add(armL);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.6, 0.15), limbMat);
  armR.position.set(0.35, 1.0, 0);
  group.add(armR);

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 0.2), limbMat);
  legL.position.set(-0.12, 0.4, 0);
  group.add(legL);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 0.2), limbMat);
  legR.position.set(0.12, 0.4, 0);
  group.add(legR);

  const position = new THREE.Vector3();
  const velocity = new THREE.Vector3();
  let yaw = 0;
  let pitch = 0;
  let flipped = false;
  let onGround = false;
  let alive = true;
  let fell = false;
  const collectedSet = new Set();

  const keys = {};
  let pointerLocked = false;

  const canvas = document.getElementById('game');

  function requestLock() {
    if (window.__shotMode) return;
    if (document.pointerLockElement !== canvas) canvas.requestPointerLock();
  }
  canvas.addEventListener('click', requestLock);
  document.addEventListener('pointerlockchange', () => {
    pointerLocked = document.pointerLockElement === canvas;
  });
  document.addEventListener('mousemove', (e) => {
    if (!pointerLocked) return;
    yaw -= e.movementX * 0.0022;
    pitch -= e.movementY * 0.0022;
    pitch = Math.max(-1.1, Math.min(1.1, pitch));
  });

  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (GRAVITY_KEYS.includes(k)) {
      flipped = !flipped;
      velocity.y = -velocity.y;
      if (callbacks && callbacks.onFlip) callbacks.onFlip(flipped);
    }
    if (k === ' ') keys['jump'] = true;
  });
  document.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = false;
    if (k === ' ') keys['jump'] = false;
  });

  function collides(px, py, pz) {
    const half = 0.3;
    const minX = Math.floor(px - half + 0.001);
    const maxX = Math.floor(px + half - 0.001);
    const minY = Math.floor(py + 0.001);
    const maxY = Math.floor(py + 1.799);
    const minZ = Math.floor(pz - half + 0.001);
    const maxZ = Math.floor(pz + half - 0.001);
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const b = world.getBlock(x, y, z);
          if (b && isSolid(b)) return true;
        }
      }
    }
    return false;
  }

  function triggerFall(reason) {
    if (fell) return;
    fell = true;
    alive = false;
    if (callbacks && callbacks.onFall) callbacks.onFall(reason);
  }

  function checkCollect() {
    const petals = world.petalPositions || [];
    for (const p of petals) {
      const key = p.x + ',' + p.y + ',' + p.z;
      if (collectedSet.has(key)) continue;
      const b = world.getBlock(p.x, p.y, p.z);
      if (b !== 'petal') { collectedSet.add(key); continue; }
      const pcx = position.x;
      const pcy = position.y + 0.9;
      const pcz = position.z;
      const d = Math.hypot((p.x + 0.5) - pcx, (p.y + 0.5) - pcy, (p.z + 0.5) - pcz);
      if (d < 1.5) {
        collectedSet.add(key);
        world.setBlock(p.x, p.y, p.z, null);
        if (callbacks && callbacks.onPetal) callbacks.onPetal({ x: p.x, y: p.y, z: p.z });
      }
    }
  }

  function reset() {
    const s = world.spawn || { x: 0, y: 1, z: 18, yaw: 0 };
    position.set(s.x, s.y, s.z);
    velocity.set(0, 0, 0);
    yaw = s.yaw || 0;
    pitch = 0;
    flipped = false;
    onGround = false;
    alive = true;
    fell = false;
    collectedSet.clear();
    group.position.copy(position);
    group.rotation.set(0, 0, 0);
    syncOut();
  }

  function syncOut() {
    playerObj.position.copy(position);
    playerObj.velocity.copy(velocity);
    playerObj.yaw = yaw;
    playerObj.pitch = pitch;
    playerObj.flipped = flipped;
    playerObj.onGround = onGround;
    playerObj.alive = alive;
  }

  function update(delta) {
    if (!alive) return;
    const g = PLAYER.gravity;
    if (!flipped) velocity.y -= g * delta;
    else velocity.y += g * delta;

    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const rx = fz, rz = -fx;
    let wx = 0, wz = 0;
    if (keys['w']) { wx += fx; wz += fz; }
    if (keys['s']) { wx -= fx; wz -= fz; }
    if (keys['a']) { wx -= rx; wz -= rz; }
    if (keys['d']) { wx += rx; wz += rz; }
    const wl = Math.hypot(wx, wz);
    if (wl > 0) { wx = wx / wl * PLAYER.walkSpeed; wz = wz / wl * PLAYER.walkSpeed; }
    else { wx = 0; wz = 0; }
    velocity.x = wx;
    velocity.z = wz;

    if (keys['jump'] && onGround) {
      velocity.y = flipped ? -PLAYER.jump : PLAYER.jump;
      onGround = false;
      keys['jump'] = false;
    }

    onGround = false;

    let nx = position.x + velocity.x * delta;
    if (collides(nx, position.y, position.z)) {
      velocity.x = 0;
      nx = position.x;
    }
    position.x = nx;

    let nz = position.z + velocity.z * delta;
    if (collides(position.x, position.y, nz)) {
      velocity.z = 0;
      nz = position.z;
    }
    position.z = nz;

    const prevVy = velocity.y;
    let ny = position.y + velocity.y * delta;
    if (collides(position.x, ny, position.z)) {
      velocity.y = 0;
      ny = position.y;
      const along = flipped ? (prevVy > 0) : (prevVy < 0);
      if (along) onGround = true;
    }
    position.y = ny;

    group.position.copy(position);
    group.rotation.y = yaw;
    group.rotation.x = flipped ? Math.PI : 0;

    checkCollect();

    if (!flipped) {
      if (position.y < ISLAND.bottomPoint - 20) triggerFall('fell off the island');
    } else {
      if (position.y > 60) triggerFall('fell off the sky island');
    }

    syncOut();
  }

  const playerObj = {
    group,
    position: position,
    velocity: velocity,
    yaw: 0,
    pitch: 0,
    flipped: false,
    onGround: false,
    alive: true,
    get gravityDir() { return flipped ? 1 : -1; },
    get gravityDirection() { return flipped ? 1 : -1; },
    reset,
    update,
  };

  reset();
  return playerObj;
}
