import * as THREE from 'three';

export function createParticles(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // petals
  const PETAL_COUNT = 200;
  const petalGeo = new THREE.PlaneGeometry(0.18, 0.18);
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb7c5, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
  group.add(petalMesh);

  const positions = [];
  const baseVel = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    positions.push(new THREE.Vector3((Math.random() - 0.5) * 70, Math.random() * 30 - 5, (Math.random() - 0.5) * 70));
    baseVel.push(new THREE.Vector3((Math.random() - 0.5) * 0.4, -(0.4 + Math.random() * 0.9), (Math.random() - 0.5) * 0.4));
  }
  const phases = Array.from({ length: PETAL_COUNT }, () => Math.random() * Math.PI * 2);

  // fireflies
  const FF_COUNT = 80;
  const ffPos = new Float32Array(FF_COUNT * 3);
  const ffBase = [];
  for (let i = 0; i < FF_COUNT; i++) {
    const x = (Math.random() - 0.5) * 50;
    const y = Math.random() * 18 - 4;
    const z = (Math.random() - 0.5) * 50;
    ffPos[i * 3] = x; ffPos[i * 3 + 1] = y; ffPos[i * 3 + 2] = z;
    ffBase.push({ x, y, z, phase: Math.random() * Math.PI * 2 });
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({ color: 0xffdd88, size: 0.14, transparent: true, opacity: 0.95, sizeAttenuation: true });
  const ff = new THREE.Points(ffGeo, ffMat);
  group.add(ff);

  let time = 0;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();

  function update(dt, flipped) {
    time += dt;
    for (let i = 0; i < PETAL_COUNT; i++) {
      const v = baseVel[i];
      const p = positions[i];
      const vy = flipped ? Math.abs(v.y) : -Math.abs(v.y);
      p.x += v.x * dt + Math.sin(time * 0.6 + phases[i]) * 0.02;
      p.y += vy * dt;
      p.z += v.z * dt + Math.cos(time * 0.5 + phases[i]) * 0.02;
      if (!flipped) {
        if (p.y < -12) p.y = 26;
      } else {
        if (p.y > 26) p.y = -12;
      }
      if (p.x > 36) p.x = -36;
      if (p.x < -36) p.x = 36;
      if (p.z > 36) p.z = -36;
      if (p.z < -36) p.z = 36;
      e.set(Math.sin(time + phases[i]) * 0.6, phases[i] + time * 0.4, Math.cos(time * 0.7 + phases[i]) * 0.4);
      q.setFromEuler(e);
      m.makeTranslation(p.x, p.y, p.z);
      m.multiply(new THREE.Matrix4().makeRotationFromQuaternion(q));
      petalMesh.setMatrixAt(i, m);
    }
    petalMesh.instanceMatrix.needsUpdate = true;

    const arr = ff.geometry.attributes.position.array;
    for (let i = 0; i < FF_COUNT; i++) {
      const b = ffBase[i];
      arr[i * 3] = b.x + Math.sin(time * 0.8 + b.phase) * 0.6;
      arr[i * 3 + 1] = b.y + Math.sin(time * 1.1 + b.phase * 2) * 0.4;
      arr[i * 3 + 2] = b.z + Math.cos(time * 0.9 + b.phase) * 0.6;
    }
    ff.geometry.attributes.position.needsUpdate = true;
  }

  return { group, update };
}
