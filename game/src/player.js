import * as THREE from 'three';
import { BLOCK, isSolid } from './blocks.js';
import { PLAYER, GRAVITY_NORMAL, GRAVITY_FLIPPED } from './config.js';

export function createPlayer({ scene, world, worldGroupRef, textures }) {
  const tl = new THREE.TextureLoader();
  const faceTex = tl.load('assets/textures/face.png');
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const kimonoTex = tl.load('assets/textures/kimono.png');
  kimonoTex.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c9a0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, color: 0xffffff });
  const kimonoMat = new THREE.MeshStandardMaterial({ map: kimonoTex, color: 0xffffff });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });

  // head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), [skinMat, skinMat, hairMat, skinMat, faceMat, skinMat]);
  head.position.set(0, 1.35, 0);
  // hair cap
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.25, 0.72), hairMat);
  hair.position.set(0, 1.72, 0);
  // body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.5), kimonoMat);
  body.position.set(0, 0.55, 0);
  // arms
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 0.25), darkMat);
  armL.position.set(-0.55, 0.55, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 0.25), darkMat);
  armR.position.set(0.55, 0.55, 0);
  // legs
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 0.3), darkMat);
  legL.position.set(-0.2, -0.35, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 0.3), darkMat);
  legR.position.set(0.2, -0.35, 0);

  group.add(head, hair, body, armL, armR, legL, legR);
  scene.add(group);

  const pos = new THREE.Vector3(PLAYER.spawn.x, PLAYER.spawn.y, PLAYER.spawn.z);
  group.position.copy(pos);

  let yaw = Math.PI;
  let pitch = 0;
  const vel = new THREE.Vector3();
  let gravity = GRAVITY_NORMAL;
  let onGround = false;

  const keys = {};
  window.addEventListener('keydown', (e) => { keys[e.code] = true; });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  const canvas = document.getElementById('canvas');
  canvas.addEventListener('click', () => {
    if (!document.pointerLockElement) canvas.requestPointerLock();
  });
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement) {
      yaw -= e.movementX * 0.002;
      pitch -= e.movementY * 0.002;
      if (pitch < -1.2) pitch = -1.2;
      if (pitch > 1.2) pitch = 1.2;
    }
  });

  // mining/placing handled by main via callbacks? We'll expose raycast
  function collides(px, py, pz) {
    const minX = Math.floor(px - 0.28), maxX = Math.floor(px + 0.28);
    const minY = Math.floor(py), maxY = Math.floor(py + 1.7);
    const minZ = Math.floor(pz - 0.28), maxZ = Math.floor(pz + 0.28);
    for (let x = minX; x <= maxX; x++)
      for (let y = minY; y <= maxY; y++)
        for (let z = minZ; z <= maxZ; z++) {
          if (isSolid(world.getBlock(x, y, z))) return true;
        }
    return false;
  }

  function raycast(origin, dir, maxDist) {
    maxDist = maxDist || 6;
    let x = Math.floor(origin.x), y = Math.floor(origin.y), z = Math.floor(origin.z);
    const stepX = dir.x > 0 ? 1 : (dir.x < 0 ? -1 : 0);
    const stepY = dir.y > 0 ? 1 : (dir.y < 0 ? -1 : 0);
    const stepZ = dir.z > 0 ? 1 : (dir.z < 0 ? -1 : 0);
    const tDeltaX = stepX !== 0 ? Math.abs(1 / dir.x) : Infinity;
    const tDeltaY = stepY !== 0 ? Math.abs(1 / dir.y) : Infinity;
    const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dir.z) : Infinity;
    let tMaxX = stepX > 0 ? (Math.floor(origin.x) + 1 - origin.x) / dir.x : (stepX < 0 ? (Math.floor(origin.x) - origin.x) / dir.x : Infinity);
    let tMaxY = stepY > 0 ? (Math.floor(origin.y) + 1 - origin.y) / dir.y : (stepY < 0 ? (Math.floor(origin.y) - origin.y) / dir.y : Infinity);
    let tMaxZ = stepZ > 0 ? (Math.floor(origin.z) + 1 - origin.z) / dir.z : (stepZ < 0 ? (Math.floor(origin.z) - origin.z) / dir.z : Infinity);
    let dist = 0;
    let px = x, py = y, pz = z;
    if (isSolid(world.getBlock(x, y, z))) {
      // inside; nudge
    }
    for (let i = 0; i < 200; i++) {
      if (dist > maxDist) break;
      if (isSolid(world.getBlock(x, y, z))) {
        return { hit: true, block: { x, y, z }, prev: { x: px, y: py, z: pz } };
      }
      px = x; py = y; pz = z;
      if (tMaxX < tMaxY && tMaxX < tMaxZ) {
        x += stepX; dist = tMaxX; tMaxX += tDeltaX;
      } else if (tMaxY < tMaxZ) {
        y += stepY; dist = tMaxY; tMaxY += tDeltaY;
      } else {
        z += stepZ; dist = tMaxZ; tMaxZ += tDeltaZ;
      }
    }
    return { hit: false };
  }

  function setGravity(g) { gravity = g; }

  function reset() {
    pos.set(PLAYER.spawn.x, PLAYER.spawn.y, PLAYER.spawn.z);
    vel.set(0, 0, 0);
    yaw = Math.PI;
    pitch = 0;
    onGround = false;
  }

  function update(dt) {
    const speed = PLAYER.speed;
    const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    let mx = 0, mz = 0;
    if (keys['KeyW']) { mx += forward.x; mz += forward.z; }
    if (keys['KeyS']) { mx -= forward.x; mz -= forward.z; }
    if (keys['KeyA']) { mx -= right.x; mz -= right.z; }
    if (keys['KeyD']) { mx += right.x; mz += right.z; }
    const len = Math.hypot(mx, mz);
    if (len > 0) { mx /= len; mz /= len; }
    vel.x = mx * speed;
    vel.z = mz * speed;
    vel.y += gravity * dt;

    // jump
    if (keys['Space'] && onGround) {
      vel.y = gravity < 0 ? PLAYER.jump : -PLAYER.jump;
      onGround = false;
      keys['Space'] = false;
    }

    // move x
    const prevX = pos.x;
    pos.x += vel.x * dt;
    if (collides(pos.x, pos.y, pos.z)) { pos.x = prevX; vel.x = 0; }
    // move y
    const prevY = pos.y;
    pos.y += vel.y * dt;
    let collidedY = false;
    if (collides(pos.x, pos.y, pos.z)) { pos.y = prevY; vel.y = 0; collidedY = true; }
    // move z
    const prevZ = pos.z;
    pos.z += vel.z * dt;
    if (collides(pos.x, pos.y, pos.z)) { pos.z = prevZ; vel.z = 0; }

    onGround = collidedY;

    group.position.copy(pos);
    group.rotation.y = yaw;
  }

  function updateCamera(cam) {
    const offset = new THREE.Vector3(0, 2.0, 4.2);
    const r = new THREE.Euler(0, yaw, 0);
    offset.applyEuler(r);
    cam.position.copy(pos).add(offset);
    cam.lookAt(pos.x, pos.y + 1.2, pos.z);
  }

  return {
    group,
    position: pos,
    keys,
    yaw: () => yaw,
    setGravity,
    reset,
    update,
    updateCamera,
    raycast,
    pitch: () => pitch,
  };
}
